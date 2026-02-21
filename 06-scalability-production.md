# Scalability & Production Principles

## Scaling from 10 Users → 100k Users

### Phase 1: 10-1,000 Users (MVP)
**Infrastructure**:
- Single server (Vercel/Railway/Render)
- PostgreSQL (managed, single instance)
- Redis (managed, single instance)
- File storage (local or S3)

**Cost**: ~$50-100/month

**Characteristics**:
- All services on one platform
- No load balancing needed
- Simple deployment (git push)
- Manual monitoring

---

### Phase 2: 1,000-10,000 Users
**Infrastructure**:
- **Frontend**: Vercel (auto-scales)
- **Backend**: Railway/Render (auto-scales, but may need manual config)
- **Database**: PostgreSQL (managed, single instance, vertical scaling)
- **Redis**: Managed Redis (single instance)
- **File storage**: S3 or Cloudflare R2
- **CDN**: Cloudflare (for static assets)

**Cost**: ~$200-500/month

**Changes**:
- Move file storage to S3 (separate from compute)
- Add CDN for static assets
- Database connection pooling (PgBouncer)
- Basic monitoring (Sentry, Logtail)

---

### Phase 3: 10,000-100,000 Users
**Infrastructure**:
- **Frontend**: Vercel (auto-scales)
- **Backend**: Kubernetes or managed containers (ECS, GKE)
- **Database**: PostgreSQL (managed, read replicas)
- **Redis**: Redis Cluster (high availability)
- **File storage**: S3 with CloudFront CDN
- **Queue**: Bull with Redis (horizontal scaling)
- **Load balancer**: Application load balancer
- **Monitoring**: Datadog/New Relic (full observability)

**Cost**: ~$1,000-3,000/month

**Changes**:
- **Horizontal scaling**: Multiple backend instances
- **Read replicas**: Database reads from replicas, writes to primary
- **Caching layer**: Redis for frequently accessed data
- **Queue workers**: Separate workers for background jobs
- **Auto-scaling**: Scale based on CPU/memory/queue depth

---

## Caching Strategies

### 1. Application-Level Caching

#### Resume Parsing Cache
**What**: Parsed resume data
**Key**: `resume:parse:{file_hash}`
**TTL**: 7 days
**Why**: Same file = same parse result

```typescript
const cacheKey = `resume:parse:${fileHash}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

const parsed = await parseResume(file);
await redis.setex(cacheKey, 7 * 24 * 60 * 60, JSON.stringify(parsed));
return parsed;
```

#### Job Description Analysis Cache
**What**: Extracted keywords, skills from job description
**Key**: `job:analyze:{text_hash}`
**TTL**: 30 days
**Why**: Same job description = same analysis

#### Match Score Cache
**What**: Calculated match scores
**Key**: `match:{resume_id}:{job_id}`
**TTL**: 1 hour (or until resume/job changes)
**Why**: Scores don't change unless resume/job changes

#### AI Suggestions Cache
**What**: Generated AI suggestions
**Key**: `suggestions:{resume_id}:{job_id}`
**TTL**: 7 days
**Why**: Same resume + job = same suggestions (mostly)

**Invalidation**:
- Invalidate if resume changes (new version)
- Invalidate if job description changes
- User can force refresh (bypass cache)

---

### 2. Database Query Caching

#### Frequently Accessed Data
- **User's resumes**: Cache list for 5 minutes
- **Resume versions**: Cache latest version for 1 minute
- **Match scores**: Cache for 1 hour

**Implementation**: Application-level (Redis), not database-level

**Why**: Database query cache is less flexible, harder to invalidate

---

### 3. CDN Caching

#### Static Assets
- **Frontend assets**: JS, CSS, images (long TTL, cache busting via hash)
- **Exported resumes**: Cache PDF/TXT exports (if public URLs)

**CDN**: Cloudflare or CloudFront

**Cache headers**:
```
Cache-Control: public, max-age=31536000, immutable
```

---

### 4. Browser Caching

#### Client-Side Cache
- **Resume data**: localStorage (user's current resume)
- **Suggestions**: sessionStorage (temporary, cleared on close)
- **API responses**: React Query cache (5 minutes default)

**Why**: Reduce API calls, faster UX

---

## Horizontal Scaling

### Backend Scaling

#### Stateless Design
**Requirement**: All backend instances must be stateless

**What this means**:
- No local file storage (use S3)
- No in-memory state (use Redis)
- No session storage (use JWT or Redis sessions)
- Shared database (PostgreSQL)

**Benefits**:
- Any instance can handle any request
- Easy to add/remove instances
- No sticky sessions needed

#### Load Balancing
**Strategy**: Round-robin or least connections

**Health checks**: 
- `/health` endpoint (checks DB, Redis connectivity)
- Remove unhealthy instances from pool

**Session affinity**: Not needed (stateless)

#### Auto-Scaling
**Triggers**:
- CPU usage > 70% (scale up)
- CPU usage < 30% (scale down)
- Queue depth > 100 (scale up workers)
- Queue depth < 10 (scale down workers)

**Min instances**: 2 (for high availability)
**Max instances**: 10 (cost control)

---

### Database Scaling

#### Read Replicas
**Strategy**: 
- Writes → Primary database
- Reads → Read replicas (for non-critical reads)

**Use cases for read replicas**:
- Resume list (user's resumes)
- Match scores (historical)
- Analytics queries

**Use cases for primary**:
- Resume creation/updates
- Match score calculation (needs latest data)
- Transactional operations

**Implementation**:
```typescript
// Write to primary
const resume = await db.primary.resumes.create(data);

// Read from replica (if available)
const resumes = await db.replica.resumes.findMany({ userId });
```

#### Connection Pooling
**Tool**: PgBouncer or built-in pooler

**Configuration**:
- Max connections per instance: 20
- Total pool size: 100 (shared across instances)
- Idle timeout: 30 seconds

**Why**: Database connections are expensive, pool them

#### Vertical Scaling
**When**: Read replicas not enough, need more CPU/memory

**How**: Upgrade database instance size (managed service)

**Trade-off**: More expensive, but simpler than sharding

---

### Queue Scaling

#### Worker Instances
**Strategy**: Separate worker processes from API servers

**Why**: 
- API servers handle requests (fast response)
- Workers handle background jobs (can be slow)

**Scaling**:
- Scale workers independently
- Scale based on queue depth
- Min: 1 worker, Max: 5 workers

**Queue backend**: Redis (Bull queue)

**Worker types**:
1. **Resume parsing** (if large files)
2. **AI suggestion generation** (slow, expensive)
3. **ATS analysis** (if complex)
4. **Export generation** (if large resumes)

---

## Cost Control for AI Usage

### Problem
AI API calls are expensive. Uncontrolled usage = high costs.

### Solutions

#### 1. Request Limits
**Free tier**: 10 AI suggestions/day per user
**Paid tier**: Unlimited (if we add pricing)

**Implementation**: Track daily usage per user, enforce limit

#### 2. Caching (Aggressive)
**Cache AI responses**: Same input = same output (mostly)

**Cache keys**:
- Resume hash + job description hash = suggestions
- TTL: 7 days

**Invalidation**: Only if resume/job description changes

**Savings**: 70-80% reduction in AI API calls

#### 3. Batch Processing
**Group suggestions**: Generate multiple suggestions in one API call (if model supports)

**Example**: Instead of 10 separate calls, 1 call with 10 suggestions

**Savings**: 50% reduction in API calls (fewer overhead)

#### 4. Model Selection
**Use cheaper models when possible**:
- GPT-3.5 for simple tasks (keyword extraction)
- GPT-4 for complex tasks (suggestion generation)

**Fine-tuning**: Train smaller model on resume optimization (long-term)

**Savings**: 10x cost reduction (GPT-3.5 vs GPT-4)

#### 5. Cost Monitoring
**Track costs**:
- Per-user daily costs
- Per-endpoint costs
- Total daily/monthly costs

**Alerts**:
- Daily cost > $100 → Alert
- Cost spike (>2x average) → Alert
- Auto-throttle if cost exceeds budget

**Dashboard**: Show costs in admin panel

#### 6. Fallback to Rule-Based
**If AI fails or rate-limited**: Use rule-based suggestions

**User still gets value**: Just less sophisticated

**Savings**: 100% (no AI cost on fallback)

---

## Observability (Logs, Errors, Metrics)

### Logging

#### Structured Logging
**Format**: JSON (machine-readable)

**Fields**:
```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "level": "info",
  "service": "api",
  "requestId": "abc123",
  "userId": "user-456",
  "message": "Resume parsed successfully",
  "metadata": {
    "resumeId": "resume-789",
    "fileSize": 1024000,
    "parseTime": 1.2
  }
}
```

**Tool**: Winston (Node.js) or similar

**Log levels**:
- **error**: Errors, exceptions
- **warn**: Warnings, deprecations
- **info**: Important events (resume parsed, suggestion generated)
- **debug**: Detailed debugging (only in development)

#### Log Aggregation
**Tool**: 
- **Development**: Console output
- **Production**: Logtail, Datadog, or CloudWatch

**Retention**: 30 days (compliance, debugging)

#### PII Scrubbing
**Remove sensitive data**:
- Email addresses → `[REDACTED]`
- Phone numbers → `[REDACTED]`
- Resume content → Hash only (not full text)

**Why**: GDPR compliance, security

---

### Error Tracking

#### Tool: Sentry
**What it does**:
- Captures exceptions automatically
- Groups similar errors
- Shows stack traces, context
- Alerts on new errors

**Configuration**:
- **Environment**: Development, staging, production
- **Sample rate**: 100% in production (all errors)
- **Release tracking**: Track which code version caused error

**Error context**:
```typescript
Sentry.captureException(error, {
  tags: { endpoint: '/api/v1/parse', userId: user.id },
  extra: { resumeId: resume.id, fileType: file.type }
});
```

#### Error Response
**User-facing**: Friendly error message
**Developer-facing**: Error ID (for support)

```json
{
  "success": false,
  "error": {
    "code": "PARSE_ERROR",
    "message": "We couldn't parse your resume. Please try a different format.",
    "errorId": "err_abc123" // For support
  }
}
```

---

### Metrics

#### Application Metrics
**What to track**:
- **Request rate**: Requests per second
- **Response time**: p50, p95, p99 latencies
- **Error rate**: Errors per second, error percentage
- **Queue depth**: Number of pending jobs
- **AI API calls**: Calls per minute, cost per call

**Tool**: 
- **Development**: Console logs
- **Production**: Datadog, New Relic, or Prometheus + Grafana

#### Business Metrics
**What to track**:
- **Active users**: DAU, MAU
- **Resumes created**: Per day/week/month
- **Suggestions accepted**: Acceptance rate
- **Export rate**: How many users export resumes
- **Retention**: Users who return

**Tool**: Mixpanel, Amplitude, or custom analytics

#### Database Metrics
**What to track**:
- **Query performance**: Slow queries (>1 second)
- **Connection pool**: Active connections, wait time
- **Replication lag**: If using read replicas

**Tool**: PostgreSQL pg_stat_statements, managed DB monitoring

---

### Monitoring & Alerts

#### Health Checks
**Endpoint**: `GET /health`

**Checks**:
- Database connectivity
- Redis connectivity
- External API status (AI APIs)
- Disk space (if applicable)

**Response**:
```json
{
  "status": "healthy",
  "checks": {
    "database": "ok",
    "redis": "ok",
    "ai_api": "ok"
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Use**: Load balancer health checks, monitoring tools

#### Alerts
**When to alert**:
- **Error rate > 5%**: Too many errors
- **Response time p95 > 2s**: Too slow
- **Database down**: Critical
- **AI API failure rate > 10%**: Cost/quality issue
- **Queue depth > 1000**: Backlog building
- **Cost spike**: Daily cost > 2x average

**Channels**:
- **Critical**: PagerDuty (wake up on-call)
- **Warning**: Slack/email (investigate during business hours)

#### Dashboards
**What to show**:
- **System health**: Request rate, error rate, response time
- **Business metrics**: Users, resumes, exports
- **Cost tracking**: AI API costs, infrastructure costs
- **Error trends**: Top errors, error rate over time

**Tool**: Grafana, Datadog, or custom dashboard

---

## Performance Optimization

### Database Optimization
- **Indexes**: All foreign keys, frequently queried columns
- **Query optimization**: Use EXPLAIN, fix slow queries
- **Connection pooling**: Reduce connection overhead
- **Read replicas**: Offload read traffic

### API Optimization
- **Response compression**: Gzip/Brotli
- **Pagination**: Limit result sets
- **Field selection**: Only return needed fields
- **ETags**: Cache validation for unchanged resources

### Frontend Optimization
- **Code splitting**: Load only needed code
- **Lazy loading**: Load components on demand
- **Image optimization**: WebP, lazy load
- **Bundle size**: Target <200KB initial bundle

---

## Security in Production

### Infrastructure Security
- **HTTPS only**: TLS 1.2+ required
- **Security headers**: Helmet.js (CSP, HSTS, etc.)
- **Secrets management**: Environment variables, not code
- **Network isolation**: Private subnets, security groups

### Application Security
- **Input validation**: Zod schemas for all inputs
- **SQL injection**: Parameterized queries (Prisma/TypeORM)
- **XSS prevention**: React's automatic escaping
- **CSRF protection**: Next.js built-in CSRF tokens
- **Rate limiting**: Prevent abuse

### Data Security
- **Encryption at rest**: Database encryption (managed service)
- **Encryption in transit**: TLS everywhere
- **Access control**: Role-based access (if multi-user)
- **Audit logging**: Track all data access

---

## Deployment Strategy

### CI/CD Pipeline
**Steps**:
1. **Test**: Run unit tests, integration tests
2. **Build**: Build Docker image (if containerized)
3. **Deploy**: Deploy to staging
4. **Smoke tests**: Verify deployment
5. **Deploy to production**: If smoke tests pass

**Tool**: GitHub Actions, GitLab CI, or CircleCI

### Deployment Strategy
**Blue-green deployment**:
- Deploy new version alongside old
- Switch traffic when ready
- Rollback by switching back

**Canary deployment**:
- Deploy to 10% of traffic
- Monitor errors, performance
- Gradually increase to 100%

**Tool**: Kubernetes, or platform-specific (Vercel, Railway)

### Rollback Plan
**Automated rollback**:
- If error rate > 10%: Auto-rollback
- If response time > 5s: Auto-rollback

**Manual rollback**:
- One-click rollback in deployment tool
- Keep previous version available

---

## Disaster Recovery

### Backup Strategy
- **Database**: Daily backups, 30-day retention
- **File storage**: S3 versioning enabled
- **Configuration**: Infrastructure as code (Terraform)

### Recovery Procedures
- **RTO**: 1 hour (time to restore)
- **RPO**: 24 hours (data loss tolerance)
- **Documentation**: Step-by-step recovery guide

### Testing
- **Monthly**: Test restore process
- **Quarterly**: Full disaster recovery drill

