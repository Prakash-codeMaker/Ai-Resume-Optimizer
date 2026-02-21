# Frontend Architecture

## Tech Stack Choice

### Primary Stack: **Next.js 14 (App Router) + TypeScript + Tailwind CSS**

**Why Next.js**:
- **Server-side rendering**: Fast initial load, better SEO (for landing page)
- **API routes**: Can handle resume parsing server-side (privacy)
- **File uploads**: Built-in support for file handling
- **Production-ready**: Vercel deployment, automatic optimizations
- **TypeScript**: Type safety prevents bugs, better DX

**Why TypeScript**:
- **Resume data structures**: Complex nested objects need types
- **API contracts**: Type-safe API calls prevent runtime errors
- **Refactoring safety**: Large codebase needs type checking

**Why Tailwind CSS**:
- **Rapid development**: No CSS file management
- **Consistency**: Design system via utility classes
- **Performance**: Purges unused CSS automatically
- **Accessibility**: Easy to add focus states, ARIA attributes

**Alternative considered**: Vite + React
- **Rejected because**: No built-in SSR, need separate backend for file parsing
- **Would use if**: Building pure SPA with separate API server

### Supporting Libraries

- **Zustand** (state management): Lightweight, no boilerplate, perfect for resume state
- **React Hook Form** (forms): Performance, validation, file uploads
- **Zod** (validation): Type-safe schema validation, works with TypeScript
- **PDF.js** (PDF parsing): Client-side PDF text extraction (privacy)
- **React-PDF** (PDF rendering): Display PDF previews
- **Framer Motion** (animations): Subtle, performant animations (reduce anxiety)
- **React Query** (data fetching): Caching, background updates, error handling

---

## Page List and Purpose

### 1. Landing Page (`/`)
**Purpose**: Reduce anxiety, get to value immediately

**Components**:
- Hero section (value prop, CTA)
- How it works (3 steps, visual)
- Trust indicators (no sign-up required, privacy-first)
- Optional: Testimonials (real users, no fake reviews)

**No**: Pricing tables, feature lists, marketing fluff

---

### 2. Start / Upload Page (`/start`)
**Purpose**: Get resume and job description

**Components**:
- File upload component (drag & drop, progress)
- Job description input (textarea, URL option)
- Parsing status (loading, success, error)
- Resume preview (if successfully parsed)
- "Continue" button (disabled until resume parsed)

**State**:
- Uploaded file (File object)
- Parsed resume data (Resume type)
- Job description (string)
- Parsing status (idle | parsing | success | error)

---

### 3. Editor + Preview Page (`/editor`)
**Purpose**: Core editing experience, accept/reject suggestions

**Components**:
- **Left panel**: Suggestion list (grouped, filterable)
- **Right panel**: Resume preview (live, editable)
- **Top bar**: Score summary, save status, export button
- **Bottom bar**: Navigation (back, next, help)

**Layout**: Split view (suggestions | preview) or tabbed (mobile)

**State**:
- Original resume (immutable, for comparison)
- Current resume (mutable, with accepted changes)
- Suggestions (array, with accept/reject status)
- Active suggestion (highlighted in preview)
- Change log (audit trail)

---

### 4. ATS Report Page (`/report`)
**Purpose**: Final validation, show ATS compatibility

**Components**:
- **Overall Readiness Score** (single score, expandable breakdown)
- Human Warning component (if generic/robotic detected)
- Extracted text view (what ATS sees)
- Remaining issues (if any)
- Export options (PDF, TXT, DOCX)
- Version comparison (before/after, if returning user)

**State**:
- Final resume (optimized version)
- ATS analysis results
- Export format preference

---

### 5. Change Log Page (`/changes`) (Optional, for logged-in users)
**Purpose**: Show what changed, why, when

**Components**:
- Timeline of changes (chronological)
- Filter by category (keywords, formatting, etc.)
- Revert option (undo specific changes)
- Export change log (for user records)

**State**:
- Change history (array of Change objects)
- Filter state
- Selected change (for revert)

---

### 6. Export Page (`/export`)
**Purpose**: Download optimized resume

**Components**:
- Format selection (PDF, TXT, DOCX)
- Preview of selected format
- Download button
- Optional: Email copy, save to account

**State**:
- Selected format
- Export status (generating | ready | error)

---

## Component Breakdown

### Shared Components

#### `ResumeParser`
- **Purpose**: Parse uploaded file (PDF, DOCX, TXT)
- **Location**: Client-side (privacy) or server-side (if file too large)
- **Output**: Structured Resume object
- **Error handling**: Clear messages, fallback to manual entry

#### `SuggestionCard`
- **Purpose**: Display individual AI suggestion
- **Props**: `suggestion`, `onAccept`, `onReject`, `onEdit`
- **Shows**: Current text, suggested change, reasoning, impact
- **State**: Accepted/rejected/pending

#### `ResumePreview`
- **Purpose**: Live preview of resume with changes
- **Props**: `resume`, `suggestions`, `activeSuggestionId`
- **Features**: Highlight pending suggestions, show accepted changes, side-by-side toggle
- **Editable**: User can edit directly (not just accept/reject)

#### `ScoreCard`
- **Purpose**: Display ATS score with breakdown
- **Props**: `score`, `breakdown`, `explanation`
- **Visual**: Progress bars, color coding, expandable details
- **Accessibility**: ARIA labels, keyboard navigation

#### `FileUpload`
- **Purpose**: Handle file uploads
- **Features**: Drag & drop, progress, validation, error messages
- **Validation**: File type, size, format check

---

## State Management Strategy

### Global State (Zustand)

```typescript
// stores/resumeStore.ts
interface ResumeStore {
  // Resume data
  originalResume: Resume | null;
  currentResume: Resume | null;
  
  // Job description
  jobDescription: string | null;
  
  // Suggestions
  suggestions: Suggestion[];
  acceptedSuggestions: string[]; // IDs
  rejectedSuggestions: string[];
  
  // UI state
  activeSuggestionId: string | null;
  isProcessing: boolean;
  
  // Actions
  setResume: (resume: Resume) => void;
  acceptSuggestion: (id: string) => void;
  rejectSuggestion: (id: string) => void;
  applyChange: (change: Change) => void;
  reset: () => void;
}
```

**Why Zustand**:
- **Lightweight**: No providers, no boilerplate
- **TypeScript**: Full type safety
- **Performance**: Selective re-renders
- **Persistence**: Easy to add localStorage persistence

### Local State (React useState)

- Form inputs (job description textarea)
- UI toggles (sidebar open/closed, view mode)
- Temporary state (upload progress, loading states)

### Server State (React Query)

- Resume parsing API calls
- Suggestion generation API calls
- ATS analysis API calls
- Export generation

**Why React Query**:
- **Caching**: Avoid re-parsing same resume
- **Background updates**: Refresh suggestions in background
- **Error handling**: Built-in retry, error states
- **Optimistic updates**: UI updates before server confirms

---

## UX Rules

### 1. How to Avoid Overwhelm

**Problem**: Too many suggestions = paralysis

**Solutions**:
- **Group suggestions**: By category (keywords, formatting, phrasing)
- **Limit initial display**: Show top 10, "Show more" for rest
- **Priority sorting**: Most impactful first
- **Progress indicator**: "3 of 12 suggestions reviewed"
- **Bulk actions**: "Accept all keyword suggestions" (with confirmation)
- **Collapsible sections**: User controls what they see

**Visual design**:
- White space, not dense lists
- Clear hierarchy (most important = largest)
- Color coding (green = safe, yellow = review, red = important)

---

### 2. How to Show AI Suggestions Without Auto-Writing

**Problem**: Auto-writing removes user agency, causes robotic resumes

**Solutions**:
- **Always show current text first**: "Your text: ..."
- **Suggestion is clearly marked**: "Suggested: ..."
- **Reasoning visible**: "Why: Adds missing keyword 'Python'"
- **Impact visible**: "Impact: +5% keyword match"
- **No auto-apply**: User must click "Accept"
- **Edit option**: User can modify suggestion before accepting
- **Protected zones**: User can mark sections as "don't change"

**Visual design**:
- Side-by-side view (current | suggested)
- Highlight differences (diff view)
- Clear accept/reject buttons
- Undo option (revert accepted changes)

---

### 3. How to Preserve Human Voice

**Problem**: AI makes resumes sound robotic, generic

**Solutions**:
- **Minimal changes**: Suggest single words/phrases, not rewrites
- **Tone analysis**: Detect user's tone, maintain it
- **User preferences**: "Keep formal tone" / "Keep casual tone"
- **Rejection learning**: If user rejects "action verbs", reduce those suggestions
- **Protected sections**: User can lock sections from changes
- **Voice score**: Show "Voice preservation: 95%" after changes

**Technical**:
- AI model fine-tuned to preserve voice
- Constraint: Never rewrite >20% of a sentence
- Constraint: Never change meaning
- Constraint: Never add content user didn't write

---

### 4. Frontend Simplicity Rule: One Score at a Time (CRITICAL)

**Problem**: Showing multiple scores (ATS score, keyword score, formatting score, AI score) causes:
- **Anxiety**: User doesn't know which to focus on
- **Paralysis**: Too many numbers = no action
- **Confusion**: What does each score mean? Which matters most?

**Solution**: **Never show more than ONE score at a time**

**Implementation**:
- **Primary display**: Single "Overall Readiness Score" (0-100)
- **Expandable breakdown**: User can expand to see details (keywords, format, structure)
- **Progressive disclosure**: Show one thing, let user dig deeper if needed

**Example**:
```
❌ BAD (Overwhelming):
  ATS Score: 85/100
  Keyword Score: 90/100
  Formatting Score: 80/100
  Structure Score: 85/100

✅ GOOD (Simple):
  Overall Readiness: 85/100
  [Click to see breakdown]
    → Keywords: 90/100 (8/10 found)
    → Format: 80/100 (dates inconsistent)
    → Structure: 85/100 (all sections detected)
```

**Why this works**:
- **Reduces anxiety**: One number is less overwhelming
- **Clear focus**: User knows what to improve (the overall score)
- **Optional detail**: Advanced users can expand, beginners stay simple
- **Better UX**: Follows principle of progressive disclosure

**Exception**: ATS Report page can show breakdown (user explicitly requested it)

---

## Error Handling UX

### Error Types and Responses

#### 1. File Upload Errors
- **Invalid format**: "Please upload PDF, DOCX, or TXT. Your file: .jpg"
- **File too large**: "File is 10MB. Maximum: 5MB. Try compressing it."
- **Corrupted file**: "We couldn't read this file. Try exporting it again from your editor."

**UX**: Clear message, actionable solution, retry option

#### 2. Parsing Errors
- **Unparseable resume**: "We couldn't extract text from your resume. Try: 1) Export as PDF from Word, 2) Use plain text format, or 3) Enter manually."
- **Missing sections**: "We found your experience but couldn't find education. Is it missing?"

**UX**: Show what we found, offer manual entry, don't block user

#### 3. AI Processing Errors
- **API timeout**: "Analysis is taking longer than expected. Retrying..."
- **API failure**: "We couldn't generate suggestions right now. Try again in a moment."
- **Fallback**: Show rule-based suggestions if AI fails

**UX**: Optimistic, retry automatically, fallback gracefully

#### 4. Network Errors
- **Offline**: "You're offline. Changes saved locally. Will sync when online."
- **Slow connection**: Show progress, don't block UI

**UX**: Work offline, sync when online, clear status

---

## Accessibility Basics

### WCAG 2.1 AA Compliance

#### Keyboard Navigation
- All interactive elements keyboard-accessible
- Tab order logical (suggestions → preview → actions)
- Skip links for main content
- Focus indicators visible (not just outline)

#### Screen Readers
- Semantic HTML (nav, main, section, article)
- ARIA labels for icons, buttons, complex components
- Live regions for dynamic updates (suggestion accepted)
- Alt text for images, charts

#### Color Contrast
- Text: 4.5:1 minimum (WCAG AA)
- Interactive elements: 3:1 minimum
- Don't rely on color alone (use icons, text labels)

#### Forms
- Labels for all inputs
- Error messages associated with inputs (aria-describedby)
- Required fields marked (aria-required)

#### Focus Management
- Focus trap in modals
- Focus return after modal closes
- Focus visible on all interactive elements

### Testing
- Keyboard-only navigation test
- Screen reader test (NVDA, JAWS)
- Color contrast checker
- Automated a11y testing (axe-core)

---

## Performance Considerations

### Code Splitting
- Route-based splitting (each page loads separately)
- Component lazy loading (heavy components like PDF viewer)
- Dynamic imports for large libraries

### Image Optimization
- Next.js Image component (automatic optimization)
- Lazy loading for below-fold images
- WebP format when supported

### Bundle Size
- Tree shaking (remove unused code)
- Analyze bundle (webpack-bundle-analyzer)
- Target: <200KB initial bundle

### Runtime Performance
- Memoization for expensive computations (useMemo, useCallback)
- Virtual scrolling for long suggestion lists
- Debounce search/filter inputs
- Optimistic UI updates (don't wait for server)

---

## Security Considerations

### Client-Side
- **File validation**: Type, size, content check
- **XSS prevention**: Sanitize user input, use React's escaping
- **CSRF protection**: Next.js built-in CSRF tokens

### Data Privacy
- **No data persistence**: Unless user explicitly saves
- **Local storage encryption**: If storing sensitive data
- **Clear data option**: User can delete all data immediately

### API Security
- **Rate limiting**: Prevent abuse (handled by backend)
- **File size limits**: Prevent DoS (5MB max)
- **Content scanning**: Scan uploaded files for malware (backend)

