# Architecture Summary & Implementation Guide

## Production-Level Architecture Summary

### System Overview

**Product**: Truthful, ATS-first AI resume optimizer that preserves user voice while improving ATS compatibility.

**Core Principles**:
- **Truth**: Never add content user didn't write
- **Transparency**: Every suggestion explained, every score justified
- **Trust**: No paywalls, no data selling, no dark patterns
- **Control**: User approves every change, can undo anything

**Architecture Pattern**: 
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (JSONB for resumes)
- **Queue**: Bull + Redis (background AI processing)
- **Storage**: S3 (file storage)
- **Deployment**: Vercel (frontend) + Railway/Render (backend)

**Scalability**: Designed to scale from 10 → 100k users with horizontal scaling, read replicas, caching.

---

## Folder Structure

### Frontend Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── (auth)/                  # Auth routes (optional)
│   │   └── login/
│   ├── (public)/                # Public routes
│   │   ├── page.tsx             # Landing page
│   │   ├── start/               # Upload page
│   │   │   └── page.tsx
│   │   ├── editor/              # Editor page
│   │   │   └── page.tsx
│   │   ├── report/              # ATS report page
│   │   │   └── page.tsx
│   │   └── export/              # Export page
│   │       └── page.tsx
│   ├── api/                     # API routes (if needed)
│   │   └── health/
│   │       └── route.ts
│   ├── layout.tsx               # Root layout
│   └── globals.css               # Global styles
├── components/                   # React components
│   ├── ui/                      # Base UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   └── ...
│   ├── resume/                  # Resume-specific components
│   │   ├── ResumeParser.tsx
│   │   ├── ResumePreview.tsx
│   │   ├── FileUpload.tsx
│   │   └── ...
│   ├── suggestions/             # Suggestion components
│   │   ├── SuggestionCard.tsx
│   │   ├── SuggestionList.tsx
│   │   └── ...
│   ├── scores/                  # Score components
│   │   ├── ScoreCard.tsx
│   │   ├── ScoreBreakdown.tsx
│   │   └── ...
│   └── layout/                  # Layout components
│       ├── Header.tsx
│       ├── Sidebar.tsx
│       └── ...
├── lib/                         # Utilities
│   ├── api/                     # API client
│   │   ├── client.ts
│   │   └── endpoints.ts
│   ├── parsing/                 # Resume parsing
│   │   ├── pdf.ts
│   │   ├── docx.ts
│   │   └── txt.ts
│   ├── validation/              # Validation schemas
│   │   └── schemas.ts
│   ├── guards/                  # Truth guards (no hallucination)
│   │   └── truthGuard.ts        # Client-side validation of AI output
│   └── utils/                   # Helper functions
│       └── ...
├── stores/                      # State management (Zustand)
│   ├── resumeStore.ts
│   ├── suggestionStore.ts
│   └── ...
├── types/                       # TypeScript types
│   ├── resume.ts
│   ├── suggestion.ts
│   └── ...
├── hooks/                       # Custom React hooks
│   ├── useResume.ts
│   ├── useSuggestions.ts
│   └── ...
├── public/                      # Static assets
│   ├── images/
│   └── ...
├── tailwind.config.ts           # Tailwind config
├── tsconfig.json                # TypeScript config
├── next.config.js               # Next.js config
└── package.json
```

---

### Backend Structure

```
backend/
├── src/
│   ├── index.ts                 # Entry point
│   ├── app.ts                   # Express app setup
│   ├── routes/                  # API routes
│   │   ├── v1/
│   │   │   ├── parse.ts         # Resume parsing
│   │   │   ├── job-description.ts
│   │   │   ├── match.ts         # Match scoring
│   │   │   ├── suggestions.ts  # AI suggestions
│   │   │   ├── export.ts       # Export generation
│   │   │   └── health.ts       # Health check
│   │   └── ...
│   ├── controllers/             # Route handlers
│   │   ├── parseController.ts
│   │   ├── suggestionController.ts
│   │   └── ...
│   ├── services/                # Business logic
│   │   ├── parsing/
│   │   │   ├── pdfParser.ts
│   │   │   ├── docxParser.ts
│   │   │   └── resumeParser.ts
│   │   ├── ai/
│   │   │   ├── suggestionGenerator.ts
│   │   │   ├── toneAnalyzer.ts
│   │   │   └── constraints.ts  # AI constraints
│   │   ├── matching/
│   │   │   ├── keywordMatcher.ts
│   │   │   ├── scoreCalculator.ts
│   │   │   └── atsAnalyzer.ts
│   │   ├── validation/          # Code-enforced validation
│   │   │   ├── aiOutputValidator.ts  # Validates AI suggestions (no hallucinations)
│   │   │   ├── atsFormatValidator.ts # Validates ATS format compatibility
│   │   │   └── keywordValidator.ts   # Validates keyword matching
│   │   └── export/
│   │       ├── pdfExporter.ts
│   │       ├── txtExporter.ts
│   │       └── docxExporter.ts
│   ├── models/                  # Database models
│   │   ├── User.ts
│   │   ├── Resume.ts
│   │   ├── JobDescription.ts
│   │   └── ...
│   ├── repositories/            # Data access layer
│   │   ├── userRepository.ts
│   │   ├── resumeRepository.ts
│   │   └── ...
│   ├── queues/                  # Background jobs
│   │   ├── suggestionQueue.ts
│   │   ├── parseQueue.ts
│   │   └── workers/
│   │       ├── suggestionWorker.ts
│   │       └── ...
│   ├── middleware/              # Express middleware
│   │   ├── errorHandler.ts
│   │   ├── rateLimiter.ts
│   │   ├── validator.ts
│   │   └── ...
│   ├── utils/                   # Utilities
│   │   ├── logger.ts
│   │   ├── cache.ts
│   │   └── ...
│   └── config/                  # Configuration
│       ├── database.ts
│       ├── redis.ts
│       └── ...
├── migrations/                  # Database migrations
│   ├── 001_create_users.sql
│   ├── 002_create_resumes.sql
│   └── ...
├── tests/                       # Tests
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example                 # Environment variables template
├── tsconfig.json
├── package.json
└── Dockerfile                   # If containerizing
```

---

### Shared Types (Optional Monorepo)

```
shared/
├── types/                       # Shared TypeScript types
│   ├── resume.ts
│   ├── suggestion.ts
│   ├── api.ts
│   └── ...
└── package.json
```

---

## MVP Scope (30 Days)

### Phase 1: Foundation (Week 1)
**Goal**: Basic resume parsing and display

**Tasks**:
1. Set up Next.js frontend (landing page, upload page)
2. Set up Express backend (basic API structure)
3. Implement PDF parsing (client-side or server-side)
4. Display parsed resume in preview
5. Basic error handling

**Deliverable**: User can upload resume, see parsed content

---

### Phase 2: Job Description & Matching (Week 2)
**Goal**: Analyze job description and show basic match

**Tasks**:
1. Job description input (textarea)
2. Keyword extraction (rule-based)
3. Basic keyword matching (count matches)
4. Simple score calculation (keyword match %)
5. Display match score and missing keywords

**Deliverable**: User can input job description, see match score

---

### Phase 3: Suggestions (Week 3)
**Goal**: Generate and display AI suggestions

**Tasks**:
1. Integrate AI API (OpenAI/Anthropic)
2. Generate suggestions (constrained prompts)
3. Display suggestions in list
4. Accept/reject suggestions
5. Apply changes to resume preview

**Deliverable**: User can see suggestions, accept/reject them

---

### Phase 4: Polish & Export (Week 4)
**Goal**: ATS report and export

**Tasks**:
1. ATS compatibility analysis (format, structure)
2. ATS report page (score breakdown)
3. Export to PDF/TXT
4. Basic change log (what changed)
5. Error handling improvements
6. Basic styling (Tailwind)

**Deliverable**: User can see ATS report, export optimized resume

---

### MVP Features (In Scope)
✅ Resume upload (PDF, DOCX, TXT)
✅ Resume parsing and preview
✅ Job description input
✅ Keyword matching and scoring
✅ AI suggestions (constrained, no hallucinations)
✅ Accept/reject suggestions
✅ ATS compatibility report
✅ Export to PDF/TXT
✅ Basic error handling
✅ Responsive design

### MVP Features (Out of Scope)
❌ User accounts (anonymous only)
❌ Resume versioning (single version)
❌ Change log (basic only)
❌ Multiple job descriptions (one at a time)
❌ Advanced ATS simulation (basic only)
❌ DOCX export (PDF/TXT only)
❌ Analytics dashboard
❌ Email notifications

---

## Implementation Order (Vibe Coding)

### Day 1-2: Setup & Landing
1. Initialize Next.js project
2. Set up Tailwind CSS
3. Create landing page (simple, clean)
4. Add "Get Started" button → `/start`

**Why start here**: Fast win, establishes project structure

---

### Day 3-4: Upload & Parsing
1. Create `/start` page with file upload
2. Implement PDF parsing (use `pdf-parse` or `pdfjs-dist`)
3. Parse resume into structured format
4. Display parsed resume in preview
5. Handle errors (invalid file, parsing failure)

**Why next**: Core functionality, user sees value immediately

---

### Day 5-6: Job Description Input
1. Add job description textarea to `/start` page
2. Extract keywords (simple rule-based: common job keywords)
3. Show extracted keywords to user
4. Add "Continue" button → `/editor`

**Why next**: Needed for matching and suggestions

---

### Day 7-8: Basic Matching
1. Create `/editor` page (split view: suggestions | preview)
2. Implement keyword matching (count matches in resume)
3. Calculate simple score (keyword match %)
4. Display score and missing keywords
5. Show resume preview with highlighted keywords

**Why next**: User sees what's missing, understands problem

---

### Day 9-12: AI Suggestions (Core Feature)
1. Set up AI API integration (OpenAI/Anthropic)
2. Create constrained prompt (no hallucinations)
3. Generate suggestions (keywords, phrasing)
4. Display suggestions in list (left panel)
5. Implement accept/reject (apply to preview)
6. Validate suggestions (no new content)

**Why next**: Core value proposition, most complex feature

---

### Day 13-14: ATS Analysis
1. Implement format validation (dates, sections)
2. Calculate ATS compatibility score
3. Create `/report` page
4. Show score breakdown (keywords, format, structure)
5. Show extracted text (what ATS sees)

**Why next**: Final validation, builds trust

---

### Day 15-16: Export
1. Implement PDF export (use `pdfkit` or `puppeteer`)
2. Implement TXT export (plain text, ATS-optimized)
3. Create `/export` page
4. Add download buttons
5. Test exports (verify ATS can parse)

**Why next**: User needs to use optimized resume

---

### Day 17-18: Backend Setup
1. Initialize Express backend
2. Set up database (PostgreSQL, basic schema)
3. Move parsing to backend (if was client-side)
4. Set up API routes (parse, match, suggestions)
5. Connect frontend to backend

**Why now**: Need persistence, better security for file handling

---

### Day 19-20: State Management
1. Set up Zustand stores
2. Move resume state to store
3. Implement change tracking
4. Add undo/redo (basic)
5. Persist state (localStorage for anonymous users)

**Why now**: Need to manage complex state (resume, suggestions, changes)

---

### Day 21-22: Error Handling & Polish
1. Improve error messages (user-friendly)
2. Add loading states (skeleton screens)
3. Add success/error toasts
4. Improve styling (consistent, accessible)
5. Add keyboard navigation

**Why now**: Polish UX, reduce anxiety

---

### Day 23-24: Queue System (If Time)
1. Set up Redis
2. Set up Bull queue
3. Move AI suggestions to background job
4. Add WebSocket/SSE for progress updates
5. Handle job failures gracefully

**Why now**: Improve performance, don't block UI

---

### Day 25-26: Testing & Bug Fixes
1. Test all flows (happy path, error cases)
2. Fix bugs
3. Improve error handling
4. Test on different file types
5. Test on mobile devices

**Why now**: Ensure quality before launch

---

### Day 27-28: Documentation
1. Write README (setup, running locally)
2. Document API endpoints
3. Document environment variables
4. Add code comments (complex logic)

**Why now**: Needed for deployment, future development

---

### Day 29-30: Deployment
1. Deploy frontend (Vercel)
2. Deploy backend (Railway/Render)
3. Set up database (managed PostgreSQL)
4. Set up Redis (managed Redis)
5. Configure environment variables
6. Test deployed version
7. Set up monitoring (Sentry, basic logs)

**Why now**: Get to production, real users

---

## Key Implementation Decisions

### 1. Start Simple, Add Complexity
- **MVP**: Client-side parsing, no database, no accounts
- **Later**: Move to backend, add database, add accounts
- **Why**: Faster to MVP, validate concept before over-engineering

### 2. Rule-Based First, AI Second
- **MVP**: Rule-based matching, basic AI suggestions
- **Later**: More sophisticated AI, tone analysis
- **Why**: Rule-based is fast, reliable, builds trust

### 3. Anonymous First, Accounts Later
- **MVP**: No accounts, localStorage for state
- **Later**: Add accounts, versioning, persistence
- **Why**: Reduce friction, faster to value

### 4. Single Job Description
- **MVP**: One job description at a time
- **Later**: Multiple job descriptions, comparison
- **Why**: Simpler UX, faster to build

### 5. Basic Export First
- **MVP**: PDF and TXT export
- **Later**: DOCX, multiple formats, customization
- **Why**: PDF/TXT covers most use cases

---

## Success Metrics (Post-MVP)

### User Metrics
- **Completion rate**: % of users who upload → export
- **Suggestion acceptance rate**: % of suggestions accepted
- **Return rate**: % of users who come back
- **Export rate**: % of users who export resume

### Quality Metrics
- **Hallucination rate**: % of suggestions that add new content (should be 0%)
- **User-reported errors**: Bugs, incorrect suggestions
- **ATS compatibility**: Test resumes on real ATS systems

### Business Metrics
- **Cost per user**: AI API costs / active users
- **Time to value**: Time from upload to export
- **Error rate**: % of requests that fail

---

## Next Steps After MVP

1. **User feedback**: Collect feedback, identify pain points
2. **Iterate**: Fix issues, improve UX based on feedback
3. **Add accounts**: If users want to save resumes
4. **Add features**: Versioning, multiple job descriptions, etc.
5. **Scale**: Optimize performance, add caching, scale infrastructure

---

## Final Notes

This architecture is designed to be:
- **Simple**: No over-engineering, focus on core value
- **Scalable**: Can grow from 10 to 100k users
- **Trustworthy**: No hallucinations, no dark patterns, transparent
- **Maintainable**: Clean code, good structure, documented

The MVP focuses on core value: **help resumes pass ATS while preserving user voice**. Everything else is nice-to-have.

