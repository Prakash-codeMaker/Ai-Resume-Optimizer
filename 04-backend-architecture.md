# Backend Architecture

## Tech Stack Choice

### Primary Stack: **Node.js + Express + TypeScript**

**Why Node.js**:
- **Unified language**: Frontend (Next.js) and backend both TypeScript
- **Ecosystem**: Rich npm packages for resume parsing, AI integration
- **Performance**: Async I/O handles file uploads, AI API calls well
- **Deployment**: Easy deployment (Vercel, Railway, AWS Lambda)

**Why Express**:
- **Simple**: Minimal boilerplate, easy to understand
- **Middleware**: File uploads, validation, rate limiting
- **Flexible**: Can add complexity as needed
- **Zero friction**: Most developers know it, easy to get started

**Alternative: Fastify (Optional but Recommended)**
- **Better performance**: 2-3x faster than Express (benchmarks)
- **Built-in schema validation**: JSON Schema validation out of the box
- **Cleaner TypeScript support**: Better type inference
- **Future-proof**: Growing ecosystem, modern design
- **Migration path**: API-compatible with Express (easy to switch later)

**Recommendation**:
- **MVP/Quick start**: Use Express (zero friction, familiar)
- **Production/Scale**: Consider Fastify (better performance, validation)
- **Decision**: Either works, Fastify is optional refinement

**Alternative considered**: FastAPI (Python)
- **Rejected because**: Language mismatch with frontend, deployment complexity
- **Would use if**: Heavy ML/AI processing needed (but we use external APIs)

### Supporting Libraries

- **Multer** (file uploads): Handle multipart/form-data
- **Zod** (validation): Type-safe request validation
- **Bull** (job queues): Background processing for AI calls
- **Redis** (caching/queues): Job queue backend, rate limiting
- **Winston** (logging): Structured logging
- **Helmet** (security): Security headers
- **Express-rate-limit** (rate limiting): Prevent abuse

---

## API Design

### Core Endpoints

#### 1. Resume Parsing
```
POST /api/v1/parse
Content-Type: multipart/form-data

Request:
  - file: File (PDF, DOCX, TXT)
  - format?: 'pdf' | 'docx' | 'txt'

Response:
  {
    success: true,
    data: {
      resume: {
        contact: { name, email, phone, location },
        summary: string,
        experience: Array<{ title, company, dates, bullets }>,
        education: Array<{ degree, school, dates }>,
        skills: string[],
        sections: string[] // detected section names
      },
      metadata: {
        format: 'pdf',
        pageCount: 2,
        wordCount: 450,
        parsedAt: '2024-01-15T10:30:00Z'
      }
    }
  }

Error Response:
  {
    success: false,
    error: {
      code: 'PARSE_ERROR',
      message: 'Could not extract text from PDF',
      details?: any
    }
  }
```

**Implementation**:
- **PDF**: Use `pdf-parse` or `pdfjs-dist` (server-side)
- **DOCX**: Use `mammoth` (converts to HTML, then extract text)
- **TXT**: Direct text extraction
- **Fallback**: If parsing fails, return error with manual entry option

**Performance**:
- Async processing (don't block request)
- Cache parsed results (if same file hash)
- Timeout: 30 seconds max

---

#### 2. Job Description Processing
```
POST /api/v1/job-description/analyze
Content-Type: application/json

Request:
  {
    jobDescription: string,
    resumeId?: string // if matching against existing resume
  }

Response:
  {
    success: true,
    data: {
      keywords: string[], // extracted keywords
      requiredSkills: string[],
      preferredSkills: string[],
      experienceLevel: 'entry' | 'mid' | 'senior' | 'executive',
      jobTitle: string,
      company?: string,
      metadata: {
        wordCount: number,
        analyzedAt: '2024-01-15T10:30:00Z'
      }
    }
  }
```

**Implementation**:
- **Keyword extraction**: Rule-based (common job keywords) + NLP (spaCy/NLTK via API)
- **Skill extraction**: Pattern matching (bullet points, "required:", "preferred:")
- **Experience level**: Heuristic (years mentioned, title patterns)
- **Caching**: Cache analysis results (hash job description)

---

#### 3. Match Scoring
```
POST /api/v1/match/score
Content-Type: application/json

Request:
  {
    resumeId: string,
    jobDescriptionId: string
  }

Response:
  {
    success: true,
    data: {
      overallScore: number, // 0-100
      breakdown: {
        keywords: {
          score: number,
          found: string[],
          missing: string[],
          density: { [keyword: string]: number } // occurrences
        },
        format: {
          score: number,
          issues: string[] // e.g., "Dates inconsistent"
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
      },
      recommendations: Array<{
        type: 'keyword' | 'format' | 'structure' | 'length',
        priority: 'high' | 'medium' | 'low',
        message: string,
        suggestion?: any
      }>,
      humanWarning?: {  // "Secret Weapon" - ATS pass but generic to recruiters
        hasWarning: boolean,
        issues: Array<{
          type: 'phrase_repetition' | 'buzzword_density' | 'over_polished',
          severity: 'high' | 'medium' | 'low',
          message: string,
          examples: string[]  // Specific examples from resume
        }>
      }
    }
  }
```

**Implementation**:
- **Rule-based scoring**: Format, structure, length (fast, deterministic)
- **Keyword matching**: Count matches, calculate density
- **No AI for scoring**: Keep it transparent, explainable
- **Human Warning detection**: Detect generic/robotic language (see below)

**Human Warning Detection** (`services/validation/humanWarningDetector.ts`):
```typescript
interface HumanWarning {
  hasWarning: boolean;
  issues: Array<{
    type: 'phrase_repetition' | 'buzzword_density' | 'over_polished';
    severity: 'high' | 'medium' | 'low';
    message: string;
    examples: string[];
  }>;
}

class HumanWarningDetector {
  detect(resume: Resume): HumanWarning {
    const issues = [];
    
    // 1. Phrase repetition detection
    const phrases = this.extractPhrases(resume);
    const repeatedPhrases = this.findRepeatedPhrases(phrases, 3); // Appears 3+ times
    if (repeatedPhrases.length > 0) {
      issues.push({
        type: 'phrase_repetition',
        severity: repeatedPhrases.length > 5 ? 'high' : 'medium',
        message: `Phrase repetition detected: ${repeatedPhrases.length} phrases appear 3+ times`,
        examples: repeatedPhrases.slice(0, 3).map(p => `"${p.phrase}" appears ${p.count} times`)
      });
    }
    
    // 2. Buzzword density
    const buzzwords = ['synergy', 'leverage', 'utilize', 'optimize', 'streamline', 
                       'facilitate', 'implement', 'execute', 'drive', 'deliver'];
    const buzzwordCount = this.countBuzzwords(resume, buzzwords);
    const buzzwordDensity = buzzwordCount / this.getWordCount(resume);
    if (buzzwordDensity > 0.05) { // 5% of words are buzzwords
      issues.push({
        type: 'buzzword_density',
        severity: buzzwordDensity > 0.1 ? 'high' : 'medium',
        message: `High buzzword density: ${(buzzwordDensity * 100).toFixed(1)}% of words are buzzwords`,
        examples: this.findBuzzwordExamples(resume, buzzwords).slice(0, 3)
      });
    }
    
    // 3. Over-polished language
    const polishScore = this.calculatePolishScore(resume);
    if (polishScore > 0.7) { // Too perfect, sounds AI-generated
      issues.push({
        type: 'over_polished',
        severity: polishScore > 0.9 ? 'high' : 'medium',
        message: 'Resume sounds over-polished and may lack authenticity to recruiters',
        examples: this.findOverPolishedExamples(resume).slice(0, 3)
      });
    }
    
    return {
      hasWarning: issues.length > 0,
      issues
    };
  }
  
  private extractPhrases(resume: Resume): string[] {
    // Extract common phrases (2-4 word combinations)
    // Implementation: n-gram extraction
  }
  
  private findRepeatedPhrases(phrases: string[], threshold: number): Array<{phrase: string, count: number}> {
    // Find phrases that appear threshold+ times
  }
  
  private countBuzzwords(resume: Resume, buzzwords: string[]): number {
    // Count occurrences of buzzwords
  }
  
  private calculatePolishScore(resume: Resume): number {
    // Heuristic: perfect grammar, no typos, all action verbs, no casual language
    // Returns 0-1 (1 = over-polished)
  }
}
```

**Why this is a "Secret Weapon"**:
- **No other tool does this**: Competitors focus on ATS, ignore recruiter perception
- **Addresses real problem**: Resumes pass ATS but get rejected by humans
- **Builds trust**: Honest feedback, not just positive scores
- **Differentiates**: Shows we understand the full hiring process

---

#### 4. AI Refinement (Constrained)
```
POST /api/v1/suggestions/generate
Content-Type: application/json

Request:
  {
    resumeId: string,
    jobDescriptionId: string,
    options?: {
      preserveTone: boolean,
      maxSuggestions: number,
      categories: ('keywords' | 'phrasing' | 'formatting')[]
    }
  }

Response:
  {
    success: true,
    data: {
      suggestions: Array<{
        id: string,
        type: 'keyword' | 'phrasing' | 'formatting',
        category: string,
        currentText: string,
        suggestedText: string,
        reasoning: string,
        impact: {
          scoreIncrease: number,
          description: string
        },
        location: {
          section: string,
          index: number // position in section
        }
      }>,
      metadata: {
        generatedAt: '2024-01-15T10:30:00Z',
        model: 'gpt-4',
        constraints: {
          noNewContent: true,
          preserveTone: true,
          maxChangePercent: 20
        }
      }
    }
  }
```

**Implementation**:
- **AI Model**: OpenAI GPT-4 or Anthropic Claude (via API)
- **Prompt engineering**: Constrained prompts to prevent hallucinations
- **Post-processing**: Validate suggestions (no new content, preserve meaning)
- **Caching**: Cache suggestions (if same resume + job description)

**Constraints** (system-level):
1. **No new content**: Only suggest changes to existing text
2. **Preserve meaning**: Don't change facts, dates, numbers
3. **Max change**: Never suggest changing >20% of a sentence
4. **Tone preservation**: Detect user's tone, maintain it
5. **Validation**: Check suggestions against original resume

---

## Rule-Based Engine vs AI Engine Separation

### Rule-Based Engine (Fast, Deterministic)

**Purpose**: Format validation, structure checks, keyword matching

**Components**:
- **Format validator**: Check dates, email, phone format
- **Structure analyzer**: Detect sections, validate order
- **Keyword matcher**: Count keyword occurrences, calculate density
- **Length calculator**: Count pages, words, recommend length

**When to use**:
- Initial analysis (instant feedback)
- Format/structure issues (no AI needed)
- Keyword matching (deterministic)
- Fallback if AI fails

**Performance**: <100ms per resume

---

### AI Engine (Slower, Non-Deterministic)

**Purpose**: Phrasing suggestions, tone analysis, semantic matching

**Components**:
- **Suggestion generator**: Generate improvement suggestions
- **Tone analyzer**: Detect and preserve user's voice
- **Semantic matcher**: Match experience to job requirements (beyond keywords)

**When to use**:
- Phrasing improvements (after rule-based checks)
- Tone preservation (AI understands context)
- Complex matching (experience alignment)

**Performance**: 2-5 seconds per resume (depends on AI API)

**Separation**:
- Rule-based runs first (instant feedback)
- AI runs in background (async, don't block)
- User sees rule-based results immediately, AI suggestions appear progressively

---

## Async Processing (Queues, Background Jobs)

### Why Async?

**Problem**: AI API calls take 2-5 seconds. Blocking requests = bad UX.

**Solution**: Queue system for long-running tasks.

### Implementation: Bull + Redis

```typescript
// queues/suggestionQueue.ts
import Queue from 'bull';

const suggestionQueue = new Queue('suggestions', {
  redis: { host: 'localhost', port: 6379 }
});

// Add job
suggestionQueue.add('generate', {
  resumeId: '123',
  jobDescriptionId: '456'
}, {
  attempts: 3,
  backoff: { type: 'exponential', delay: 2000 }
});

// Process job
suggestionQueue.process('generate', async (job) => {
  const { resumeId, jobDescriptionId } = job.data;
  // Call AI API, generate suggestions
  return await generateSuggestions(resumeId, jobDescriptionId);
});
```

### Job Types

1. **Resume parsing** (if large file): Queue if >1MB
2. **AI suggestion generation**: Always queue (2-5 seconds)
3. **ATS analysis**: Queue if complex (multiple formats)
4. **Export generation**: Queue if large resume

### User Experience

- **Immediate response**: Return job ID, status "processing"
- **WebSocket/SSE**: Push updates when job completes
- **Polling fallback**: Client polls `/api/v1/jobs/:id/status` if no WebSocket
- **Progress updates**: Show "Generating suggestions... 50%"

---

## Rate Limiting & Cost Control

### Rate Limiting

**Purpose**: Prevent abuse, control costs

**Strategy**:
- **Per IP**: 10 requests/minute (parsing)
- **Per user** (if logged in): 50 requests/hour
- **AI endpoints**: 5 requests/minute (expensive)

**Implementation**:
```typescript
import rateLimit from 'express-rate-limit';

const parseLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: 'Too many parse requests. Please wait a moment.'
});

app.post('/api/v1/parse', parseLimiter, parseHandler);
```

**Error response**:
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please wait 30 seconds.",
    "retryAfter": 30
  }
}
```

---

### Cost Control for AI Usage

**Problem**: AI API calls are expensive. Uncontrolled usage = high costs.

**Solutions**:

1. **Request limits**:
   - Free tier: 10 AI suggestions/day
   - Paid tier: Unlimited (if we add pricing)

2. **Caching**:
   - Cache suggestions (same resume + job description = same suggestions)
   - Cache for 7 days
   - Invalidate if resume/job description changes

3. **Batch processing**:
   - Generate multiple suggestions in one API call (if possible)
   - Use cheaper models for simple tasks (GPT-3.5 for keyword extraction)

4. **Cost monitoring**:
   - Track API costs per request
   - Alert if daily cost > threshold
   - Auto-throttle if cost spike detected

5. **Fallback to rule-based**:
   - If AI API fails or rate-limited, use rule-based suggestions
   - User still gets value, just less sophisticated

**Implementation**:
```typescript
// middleware/costControl.ts
async function costControlMiddleware(req, res, next) {
  const userId = req.user?.id;
  const dailyUsage = await getDailyAIUsage(userId);
  
  if (dailyUsage >= FREE_TIER_LIMIT && !isPaidUser(userId)) {
    return res.status(429).json({
      success: false,
      error: {
        code: 'AI_LIMIT_EXCEEDED',
        message: 'Daily AI suggestion limit reached. Try again tomorrow or upgrade.'
      }
    });
  }
  
  next();
}
```

---

## How to Prevent AI Hallucinations at System Level

### Problem

AI models can:
- Add skills/experiences user doesn't have
- Change facts (dates, companies, degrees)
- Invent content

### Solutions (Multi-Layer Defense)

#### 1. Constrained Prompts

**Prompt template**:
```
You are a resume optimizer. Your task is to suggest improvements to the user's resume.

CRITICAL RULES:
1. NEVER add new content the user didn't write
2. NEVER change facts (dates, companies, degrees, numbers)
3. NEVER suggest adding skills/experiences not mentioned in the resume
4. ONLY suggest rephrasing existing text
5. MAXIMUM change: 20% of a sentence
6. PRESERVE the user's tone and voice

Resume:
{resume}

Job Description:
{jobDescription}

Generate suggestions that follow these rules.
```

#### 2. Code-Enforced Constraint Validation (CRITICAL)

**Problem**: Prompts alone are not enough. AI can still hallucinate despite instructions.

**Solution**: Add a validation layer that **rejects or modifies** AI output before it reaches the user.

**Architecture**:
```
AI Output → Constraint Validator → Accept / Reject / Modify → User
```

**Implementation** (`services/validation/aiOutputValidator.ts`):
```typescript
interface ValidationResult {
  isValid: boolean;
  reason?: string;
  modifiedSuggestion?: Suggestion; // If suggestion can be fixed
}

class AIOutputValidator {
  validate(suggestion: Suggestion, originalResume: Resume): ValidationResult {
    // Check 1: No new skills
    const originalSkills = this.extractSkills(originalResume);
    const suggestedSkills = this.extractSkills(suggestion.suggestedText);
    const newSkills = suggestedSkills.filter(s => !originalSkills.includes(s));
    if (newSkills.length > 0) {
      return {
        isValid: false,
        reason: `Suggestion adds new skills not in resume: ${newSkills.join(', ')}`
      };
    }
    
    // Check 2: No new companies
    const originalCompanies = this.extractCompanies(originalResume);
    const suggestedCompanies = this.extractCompanies(suggestion.suggestedText);
    const newCompanies = suggestedCompanies.filter(c => !originalCompanies.includes(c));
    if (newCompanies.length > 0) {
      return {
        isValid: false,
        reason: `Suggestion adds new companies not in resume: ${newCompanies.join(', ')}`
      };
    }
    
    // Check 3: No new dates (except formatting changes)
    const originalDates = this.extractDates(originalResume);
    const suggestedDates = this.extractDates(suggestion.suggestedText);
    const newDates = suggestedDates.filter(d => !this.dateMatches(d, originalDates));
    if (newDates.length > 0) {
      return {
        isValid: false,
        reason: `Suggestion changes dates: ${newDates.join(', ')}`
      };
    }
    
    // Check 4: No metrics unless number exists in input
    const originalNumbers = this.extractNumbers(originalResume);
    const suggestedNumbers = this.extractNumbers(suggestion.suggestedText);
    const newNumbers = suggestedNumbers.filter(n => !originalNumbers.includes(n));
    if (newNumbers.length > 0) {
      return {
        isValid: false,
        reason: `Suggestion adds new numbers/metrics: ${newNumbers.join(', ')}`
      };
    }
    
    // Check 5: Max change percentage
    const changePercent = this.calculateChangePercent(
      suggestion.currentText,
      suggestion.suggestedText
    );
    if (changePercent > 20) {
      return {
        isValid: false,
        reason: `Suggestion changes ${changePercent}% of text (max: 20%)`
      };
    }
    
    // Check 6: No new content (word-level check)
    const originalWords = this.extractAllWords(originalResume);
    const suggestedWords = this.extractAllWords(suggestion.suggestedText);
    const newWords = suggestedWords.filter(w => !originalWords.includes(w.toLowerCase()));
    // Allow common words (the, a, an, etc.)
    const allowedWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for'];
    const invalidNewWords = newWords.filter(w => !allowedWords.includes(w.toLowerCase()));
    if (invalidNewWords.length > 0) {
      return {
        isValid: false,
        reason: `Suggestion adds new words not in resume: ${invalidNewWords.slice(0, 5).join(', ')}`
      };
    }
    
    return { isValid: true };
  }
  
  // Helper methods
  private extractSkills(resume: Resume | string): string[] {
    // Extract skills from resume or text
    // Implementation: regex patterns, NLP, etc.
  }
  
  private extractCompanies(resume: Resume | string): string[] {
    // Extract company names
  }
  
  private extractDates(resume: Resume | string): Date[] {
    // Extract dates (with normalization)
  }
  
  private extractNumbers(text: string): number[] {
    // Extract all numbers (percentages, metrics, etc.)
  }
  
  private extractAllWords(resume: Resume | string): string[] {
    // Extract all words (normalized, lowercased)
  }
  
  private calculateChangePercent(original: string, suggested: string): number {
    // Calculate percentage of text changed (Levenshtein distance or similar)
  }
}

// Usage in suggestion generation
async function generateSuggestions(resume: Resume, jobDescription: string) {
  const aiOutput = await callAI(resume, jobDescription);
  const validator = new AIOutputValidator();
  
  const validatedSuggestions = aiOutput.suggestions
    .map(suggestion => {
      const validation = validator.validate(suggestion, resume);
      if (!validation.isValid) {
        // Log rejection for monitoring
        logger.warn('AI suggestion rejected', {
          reason: validation.reason,
          suggestionId: suggestion.id
        });
        return null; // Discard invalid suggestion
      }
      return suggestion;
    })
    .filter(s => s !== null); // Remove rejected suggestions
  
  return validatedSuggestions;
}
```

**Why this is critical**:
- **Guarantees 0% hallucination**: Code enforces rules, not just prompts
- **Auditable**: Every rejection is logged, can be analyzed
- **Explainable**: User can see why suggestion was rejected (if we show it)
- **Production-ready**: This is how real systems prevent AI errors

**Monitoring**:
- Track rejection rate (should be low if prompts are good)
- Alert if rejection rate > 10% (prompt may need improvement)
- Log all rejections for analysis

#### 3. Human-in-the-Loop

**Never auto-apply**:
- All suggestions require user approval
- User can reject suggestions
- System learns from rejections (reduce similar suggestions)

#### 4. Audit Logging

**Track all suggestions**:
- Log every suggestion generated
- Log accept/reject decisions
- If user reports hallucination, investigate and improve prompts

#### 5. A/B Testing

**Test prompts**:
- A: Current prompt
- B: More constrained prompt
- Measure: Hallucination rate (user reports), acceptance rate

#### 6. Model Selection

**Use conservative models**:
- GPT-4 (more accurate than GPT-3.5)
- Claude (better at following constraints)
- Fine-tune on resume optimization dataset (if available)

---

## Error Handling

### Error Types

1. **Validation errors**: Invalid input (400)
2. **Not found**: Resume/job description not found (404)
3. **Rate limit**: Too many requests (429)
4. **AI API errors**: External API failure (502)
5. **Internal errors**: Server errors (500)

### Error Response Format

```typescript
{
  success: false,
  error: {
    code: string, // e.g., 'PARSE_ERROR', 'RATE_LIMIT_EXCEEDED'
    message: string, // User-friendly message
    details?: any, // Additional context (dev only in production)
    retryAfter?: number // Seconds to wait before retry
  }
}
```

### Logging

- **Structured logging**: Winston with JSON format
- **Error tracking**: Sentry (production)
- **Log levels**: error, warn, info, debug
- **PII scrubbing**: Remove sensitive data from logs

---

## Security

### File Upload Security

1. **File type validation**: Whitelist (PDF, DOCX, TXT only)
2. **File size limits**: 5MB max
3. **Content scanning**: Scan for malware (ClamAV or cloud service)
4. **Sandboxing**: Parse files in isolated environment (if possible)

### API Security

1. **CORS**: Restrict to frontend domain
2. **Helmet**: Security headers
3. **Rate limiting**: Prevent DoS
4. **Input validation**: Zod schemas for all inputs
5. **SQL injection**: Use parameterized queries (if using SQL)

### Data Privacy

1. **Encryption**: Encrypt sensitive data at rest
2. **Temporary storage**: Delete files after 30 days (if no account)
3. **GDPR compliance**: User can delete all data
4. **No data selling**: Explicit in privacy policy

---

## Observability

### Logging

- **Structured logs**: JSON format, searchable
- **Request logging**: Log all API requests (method, path, status, duration)
- **Error logging**: Log stack traces, context
- **AI API logging**: Log prompts, responses (for debugging hallucinations)

### Metrics

- **Response times**: Track p50, p95, p99
- **Error rates**: Track by endpoint, error type
- **AI API costs**: Track per request, daily totals
- **Queue metrics**: Job duration, failure rate

### Monitoring

- **Uptime**: Health check endpoint (`/health`)
- **Alerts**: Alert on high error rate, slow responses, cost spikes
- **Dashboards**: Grafana or similar (visualize metrics)

### Tracing

- **Request IDs**: Include in all logs, responses
- **Correlation**: Track request through queue, AI API, database

