# Database Design

## Database Choice: PostgreSQL

**Why PostgreSQL**:
- **JSON support**: Native JSONB for flexible resume storage
- **ACID compliance**: Data integrity, transactions
- **Scalability**: Handles 100k+ users easily, can scale horizontally
- **Full-text search**: Built-in for keyword matching
- **Mature**: Production-proven, extensive tooling
- **Open source**: No vendor lock-in

**Alternative considered**: MongoDB
- **Rejected because**: Less structured, harder to query, no joins
- **Would use if**: Pure document store needed, but we need relational data (users, versions)

---

## Schema Design

### Core Tables

#### 1. Users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE, -- Soft delete
  metadata JSONB -- Flexible: preferences, settings
);

CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_created_at ON users(created_at);
```

**Why this design**:
- **UUID**: No sequential IDs (privacy, security)
- **Email optional**: Support anonymous users
- **Soft delete**: GDPR compliance (can restore if needed)
- **Metadata JSONB**: Flexible user preferences without schema changes

---

#### 2. Resumes (JSON-based)
```sql
CREATE TABLE resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL, -- User-given name: "Software Engineer Resume"
  resume_data JSONB NOT NULL, -- Full resume structure
  original_file_hash VARCHAR(64), -- SHA-256 of original file (for deduplication)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT resume_data_valid CHECK (
    resume_data ? 'contact' AND
    resume_data ? 'experience'
  )
);

CREATE INDEX idx_resumes_user_id ON resumes(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_resumes_created_at ON resumes(created_at);
CREATE INDEX idx_resumes_hash ON resumes(original_file_hash); -- For deduplication
CREATE INDEX idx_resumes_gin ON resumes USING GIN(resume_data); -- For JSON queries
```

**Resume JSONB Structure**:
```typescript
{
  contact: {
    name: string,
    email: string,
    phone?: string,
    location?: string,
    linkedin?: string,
    github?: string
  },
  summary?: string,
  experience: Array<{
    title: string,
    company: string,
    location?: string,
    startDate: string, // ISO format
    endDate: string | "Present",
    bullets: string[]
  }>,
  education: Array<{
    degree: string,
    school: string,
    location?: string,
    graduationDate?: string,
    gpa?: number
  }>,
  skills: string[],
  certifications?: Array<{
    name: string,
    issuer: string,
    date?: string
  }>,
  projects?: Array<{
    name: string,
    description: string,
    url?: string
  }>
}
```

**Why JSON-based**:
- **Flexibility**: Resume formats vary, JSON accommodates all
- **No schema changes**: Add new fields without migrations
- **Queryable**: PostgreSQL JSONB supports queries, indexing
- **Versioning**: Easy to store full resume state per version
- **Performance**: JSONB is binary, fast queries

**Trade-offs**:
- **Less structured**: Can't enforce types at DB level (validate in application)
- **Query complexity**: JSON queries are more complex than SQL
- **Acceptable because**: Resumes are documents, not relational data

---

#### 3. Resume Versions
```sql
CREATE TABLE resume_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  resume_data JSONB NOT NULL, -- Snapshot of resume at this version
  change_summary TEXT, -- Human-readable summary of changes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES users(id), -- Who made the change
  
  UNIQUE(resume_id, version_number)
);

CREATE INDEX idx_versions_resume_id ON resume_versions(resume_id);
CREATE INDEX idx_versions_created_at ON resume_versions(created_at);
```

**Why versioning**:
- **Audit trail**: See what changed, when, why
- **Revert capability**: User can undo changes
- **Comparison**: Show before/after
- **Compliance**: Track all modifications (GDPR)

**Versioning strategy**:
- **Auto-version**: Create version on every save
- **Limit versions**: Keep last 10 versions, archive older
- **Version metadata**: Store change log, user who made change

---

#### 4. Job Descriptions
```sql
CREATE TABLE job_descriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL, -- User-given name: "Google SWE"
  job_description_text TEXT NOT NULL,
  extracted_data JSONB, -- Parsed: keywords, skills, requirements
  source_url VARCHAR(500), -- If extracted from URL
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_job_descriptions_user_id ON job_descriptions(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_job_descriptions_gin ON job_descriptions USING GIN(extracted_data);
CREATE INDEX idx_job_descriptions_created_at ON job_descriptions(created_at);
```

**Extracted Data JSONB Structure**:
```typescript
{
  keywords: string[],
  requiredSkills: string[],
  preferredSkills: string[],
  experienceLevel: 'entry' | 'mid' | 'senior' | 'executive',
  jobTitle: string,
  company?: string,
  location?: string,
  salary?: {
    min?: number,
    max?: number,
    currency?: string
  }
}
```

**Why store job descriptions**:
- **Re-optimization**: User can re-optimize resume for same job
- **Comparison**: Compare multiple job descriptions
- **Analytics**: Understand what jobs users are applying for (anonymized)

---

#### 5. Match Scores
```sql
CREATE TABLE match_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
  job_description_id UUID REFERENCES job_descriptions(id) ON DELETE CASCADE,
  overall_score INTEGER NOT NULL CHECK (overall_score >= 0 AND overall_score <= 100),
  score_breakdown JSONB NOT NULL, -- Detailed breakdown
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(resume_id, job_description_id) -- One score per resume-job pair
);

CREATE INDEX idx_match_scores_resume_id ON match_scores(resume_id);
CREATE INDEX idx_match_scores_job_id ON match_scores(job_description_id);
CREATE INDEX idx_match_scores_score ON match_scores(overall_score);
CREATE INDEX idx_match_scores_created_at ON match_scores(created_at);
```

**Score Breakdown JSONB Structure**:
```typescript
{
  keywords: {
    score: number,
    found: string[],
    missing: string[],
    density: { [keyword: string]: number }
  },
  format: {
    score: number,
    issues: string[]
  },
  structure: {
    score: number,
    sections: { found: string[], missing: string[] }
  },
  length: {
    score: number,
    pages: number,
    recommended: number
  }
}
```

**Why store scores**:
- **Progress tracking**: Show improvement over time
- **Comparison**: Compare scores across different optimizations
- **Analytics**: Understand what improvements work (anonymized)

---

#### 6. Change Logs / Audit Logs
```sql
CREATE TABLE change_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  change_type VARCHAR(50) NOT NULL, -- 'suggestion_accepted', 'manual_edit', 'bulk_apply'
  change_data JSONB NOT NULL, -- What changed
  suggestion_id UUID, -- If change came from AI suggestion
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_change_logs_resume_id ON change_logs(resume_id);
CREATE INDEX idx_change_logs_user_id ON change_logs(user_id);
CREATE INDEX idx_change_logs_created_at ON change_logs(created_at);
CREATE INDEX idx_change_logs_suggestion_id ON change_logs(suggestion_id);
```

**Change Data JSONB Structure**:
```typescript
{
  section: string, // 'experience', 'skills', etc.
  location: {
    index?: number, // Position in array
    field?: string // Field name
  },
  before: string | object, // Original value
  after: string | object, // New value
  reasoning?: string // Why change was made (from AI)
}
```

**Why audit logs**:
- **Transparency**: User can see all changes
- **Debugging**: If user reports issue, can trace what happened
- **Compliance**: GDPR requires audit trail
- **Analytics**: Understand user behavior (what suggestions are accepted/rejected)

---

#### 7. Suggestions (Optional, for logged-in users)
```sql
CREATE TABLE suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
  job_description_id UUID REFERENCES job_descriptions(id) ON DELETE CASCADE,
  suggestion_data JSONB NOT NULL, -- Full suggestion object
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'rejected'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_suggestions_resume_id ON suggestions(resume_id);
CREATE INDEX idx_suggestions_status ON suggestions(status);
CREATE INDEX idx_suggestions_created_at ON suggestions(created_at);
```

**Why store suggestions**:
- **Persistence**: User can review suggestions later
- **Learning**: Track what suggestions are accepted/rejected (improve AI)
- **Re-application**: User can accept rejected suggestions later

**Note**: For anonymous users, suggestions stored in session/localStorage only.

---

## Versioning Strategy

### Approach: Snapshot-Based Versioning

**How it works**:
1. Every time user saves resume, create new version
2. Store full resume state in `resume_versions` table
3. Current version stored in `resumes.resume_data`
4. Versions are immutable (never modify, only create new)

**Benefits**:
- **Simple**: No diff calculation, just store snapshot
- **Fast reads**: Get any version instantly (no reconstruction)
- **Reliable**: No risk of corruption from diffs

**Trade-offs**:
- **Storage**: More storage (but resumes are small, ~10KB each)
- **Acceptable**: Storage is cheap, simplicity is valuable

### Version Limits

- **Keep last 10 versions** per resume
- **Archive older versions** (move to cold storage or delete)
- **User can manually create "checkpoint"** (important version to keep forever)

### Version Comparison

- **API endpoint**: `GET /api/v1/resumes/:id/versions/:v1/compare/:v2`
- **Returns**: Diff of changes between versions
- **Frontend**: Visual diff view (before/after)

---

## Data Deletion & Privacy (GDPR Mindset)

### Deletion Strategy

#### 1. Soft Delete (Default)
- **Set `deleted_at` timestamp**: Data hidden from queries
- **Retention period**: 30 days (user can restore)
- **After 30 days**: Hard delete (permanent)

#### 2. Hard Delete (User Request)
- **User requests deletion**: Delete immediately
- **Cascade**: Delete all related data (resumes, versions, scores, logs)
- **Confirmation**: Require confirmation before deletion

#### 3. Anonymous User Data
- **Auto-delete**: After 30 days of inactivity
- **No account**: Data not tied to user, delete by session ID
- **Clear policy**: Tell user data will be deleted

### Implementation

```sql
-- Soft delete
UPDATE resumes SET deleted_at = NOW() WHERE id = :id;

-- Hard delete (after 30 days)
DELETE FROM resumes WHERE deleted_at < NOW() - INTERVAL '30 days';

-- User-requested deletion
DELETE FROM resumes WHERE user_id = :user_id;
DELETE FROM users WHERE id = :user_id;
```

### Privacy Features

1. **No data selling**: Explicit in privacy policy
2. **Data export**: User can export all their data (GDPR right)
3. **Data portability**: Export in standard format (JSON)
4. **Consent**: Clear consent for data processing
5. **Anonymization**: Analytics use anonymized data only

### Compliance

- **GDPR**: Right to access, delete, portability
- **CCPA**: Similar rights for California users
- **Privacy policy**: Clear, accessible, updated

---

## Query Patterns

### Common Queries

#### 1. Get user's resumes
```sql
SELECT * FROM resumes 
WHERE user_id = :user_id 
  AND deleted_at IS NULL 
ORDER BY updated_at DESC;
```

#### 2. Get resume with latest version
```sql
SELECT 
  r.*,
  rv.resume_data as version_data,
  rv.version_number
FROM resumes r
LEFT JOIN resume_versions rv ON r.id = rv.resume_id
WHERE r.id = :resume_id
  AND r.deleted_at IS NULL
ORDER BY rv.version_number DESC
LIMIT 1;
```

#### 3. Search resumes by keyword (JSONB query)
```sql
SELECT * FROM resumes
WHERE resume_data @> '{"skills": ["Python"]}'::jsonb
  AND deleted_at IS NULL;
```

#### 4. Get match scores for resume
```sql
SELECT 
  ms.*,
  jd.title as job_title
FROM match_scores ms
JOIN job_descriptions jd ON ms.job_description_id = jd.id
WHERE ms.resume_id = :resume_id
ORDER BY ms.overall_score DESC;
```

#### 5. Get change log for resume
```sql
SELECT * FROM change_logs
WHERE resume_id = :resume_id
ORDER BY created_at DESC
LIMIT 100;
```

---

## Indexing Strategy

### Primary Indexes
- **Primary keys**: All tables have UUID primary key
- **Foreign keys**: Indexed for joins
- **Timestamps**: Indexed for sorting (created_at, updated_at)

### JSONB Indexes
- **GIN indexes**: On JSONB columns for fast queries
- **Partial indexes**: On non-deleted rows (WHERE deleted_at IS NULL)

### Performance Considerations
- **Query analysis**: Use EXPLAIN to optimize slow queries
- **Connection pooling**: Use PgBouncer or similar
- **Read replicas**: For read-heavy workloads (if needed at scale)

---

## Migration Strategy

### Approach: Versioned Migrations

- **Tool**: Use migration tool (node-pg-migrate, Knex, Prisma)
- **Version control**: All migrations in git
- **Rollback**: Every migration has down migration
- **Testing**: Test migrations on staging before production

### Example Migration

```sql
-- migrations/001_create_users.sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- migrations/001_create_users.down.sql
DROP TABLE users;
```

---

## Backup & Recovery

### Backup Strategy
- **Daily backups**: Full database backup
- **Point-in-time recovery**: WAL archiving (if critical)
- **Retention**: Keep 30 days of backups
- **Testing**: Test restore process monthly

### Disaster Recovery
- **RTO**: Recovery Time Objective: 1 hour
- **RPO**: Recovery Point Objective: 24 hours (daily backup)
- **Failover**: Automated failover to replica (if available)

