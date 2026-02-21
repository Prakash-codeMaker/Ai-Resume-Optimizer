# User Flow Design

## Design Philosophy

**Reduce anxiety at every step.** Job searching is stressful. The tool should feel like a helpful editor, not a judgmental AI.

**Show, don't tell.** Users see their resume improving in real-time, not abstract scores.

**Preserve agency.** Every change is a suggestion, not a command.

---

## Complete User Journey

### Step 1: Landing → First Action
**Purpose**: Reduce anxiety, set expectations, get to value immediately

**Flow**:
1. Clean landing page with one CTA: "Optimize Your Resume"
2. No sign-up required (prominent "Try without account" button)
3. Brief, honest value prop: "Pass ATS filters. Keep your voice."
4. Optional: "How it works" (3 steps, <30 seconds to read)

**Why this exists**:
- **Problem**: Users are skeptical. They've been burned by tools that require sign-ups, then lock features.
- **Solution**: Immediate access builds trust. No friction = no anxiety.
- **UX Rule**: Maximum 2 clicks to start. No forms, no surveys, no "tell us about yourself."

**Exit points**: 
- User can leave immediately if they don't trust it
- No dark patterns to capture email

---

### Step 2: Resume Upload + Job Description Input
**Purpose**: Get the two inputs needed for optimization

**Flow**:
1. **Resume upload**:
   - Drag & drop or click to upload
   - Accepts: PDF, DOCX, TXT
   - Immediate feedback: "Parsing..." → "Found 3 sections, 2 work experiences"
   - If parsing fails: Clear error + manual input option
   
2. **Job description input**:
   - Text area (paste job description)
   - Optional: URL (we extract text)
   - Real-time keyword extraction preview: "Found 12 key skills"
   - "Skip for now" option (generic optimization)

**Why this exists**:
- **Problem**: Users don't know what to optimize for. Generic optimization is useless.
- **Solution**: Job description provides target. Without it, we're guessing.
- **UX Rule**: Show what we found immediately. Transparency builds trust.

**Error handling**:
- Unparseable resume → Offer manual entry or format help
- Empty job description → Warn but allow (generic mode)
- File too large → Clear limit (5MB) with compression suggestion

---

### Step 3: Analysis & Feedback
**Purpose**: Show what we found, what's missing, what's strong

**Flow**:
1. **Resume structure analysis** (instant, rule-based):
   - Sections found: ✓ Contact, ✓ Experience, ✓ Education, ⚠ Skills (weak)
   - Format issues: ⚠ Dates inconsistent, ✓ ATS-friendly format
   - Length: ⚠ 3 pages (recommend 2 for your level)

2. **Job match analysis** (AI-powered, 5-10 seconds):
   - Keyword match: "8/12 key skills found"
   - Missing keywords: "Python, AWS, Docker" (suggest where to add)
   - Experience alignment: "Your 'Project Manager' role matches 'Product Manager' requirements"
   - Tone analysis: "Resume is professional but could be more action-oriented"

3. **ATS compatibility score** (rule-based + AI):
   - Overall: 72/100
   - Breakdown:
     - Format: 95/100 (excellent)
     - Keywords: 65/100 (missing 4 key terms)
     - Structure: 80/100 (good)
     - Length: 60/100 (too long)

**Why this exists**:
- **Problem**: Users don't know what's wrong. Generic "your resume is 60% good" is useless.
- **Solution**: Specific, actionable feedback. Show exactly what to fix.
- **UX Rule**: Every score has an explanation. No black boxes.

**Visual design**:
- Use progress bars, not just numbers
- Green/yellow/red color coding (accessible)
- Expandable sections (don't overwhelm)
- "Learn more" links for each metric

---

### Step 4: Editing Loop (Accept/Reject Suggestions)
**Purpose**: Let user control every change, preserve voice

**Flow**:
1. **Suggestion panel** (left side):
   - Grouped by category: "Keywords", "Formatting", "Phrasing", "Structure"
   - Each suggestion shows:
     - Current text (highlighted in resume)
     - Suggested change
     - Reasoning: "Adds missing keyword 'Python' from job description"
     - Impact: "Increases keyword match by +5%"
   
2. **Resume preview** (right side):
   - Live preview of accepted changes
   - Highlighted sections show pending suggestions
   - Side-by-side view toggle (before/after)

3. **Interaction**:
   - Click suggestion → See in context
   - "Accept" → Change applied
   - "Reject" → Suggestion dismissed
   - "Edit" → User modifies suggestion before accepting
   - Bulk actions: "Accept all keyword suggestions" (with confirmation)

**Why this exists**:
- **Problem**: Auto-writing removes user agency. Users feel like they're not in control.
- **Solution**: Every change is a suggestion. User decides. This preserves voice and builds trust.
- **UX Rule**: Never auto-apply. Always show reasoning. Always allow rejection.

**Preserving human voice**:
- Suggestions are minimal: "Add keyword here" not "Rewrite entire bullet"
- Tone analysis: "Your resume is formal. Suggestions maintain this tone."
- User can mark sections as "don't change" (protected zones)
- AI learns from rejections (if user rejects "action verbs", reduce those suggestions)

**Editing loop continues until**:
- User is satisfied
- User clicks "Generate ATS Report" (final check)
- User exports (implicit satisfaction)

---

### Step 5: ATS Report
**Purpose**: Final validation before export, show what ATS will see

**Flow**:
1. **ATS simulation**:
   - Parse resume as ATS would (text extraction, section detection)
   - Show extracted text (what ATS actually reads)
   - Highlight parsing issues: "Section 'Professional Summary' not detected as summary"

2. **Final scores**:
   - Keyword density: "Python appears 3 times (optimal: 2-4)"
   - Format compatibility: "100% ATS-readable"
   - Section detection: "All sections recognized"
   - Overall: 88/100 (up from 72)

3. **Human Warning** (if applicable):
   - ⚠️ "This section may pass ATS but sounds generic to recruiters"
   - Detected issues:
     - Phrase repetition: "Led cross-functional team" appears 4 times
     - Buzzword density: High use of "synergy", "leverage", "utilize"
     - Over-polished language: Resume sounds too perfect, may lack authenticity
   - **Why this matters**: Recruiters see 100+ resumes. Generic ones get rejected even if ATS passes.
   - **Recommendation**: Add personal touches, vary language, use specific examples

4. **Remaining issues** (if any):
   - "2 keywords still missing (optional: Docker, Kubernetes)"
   - "Consider shortening to 2 pages"

4. **Export options**:
   - PDF (formatted, human-readable)
   - TXT (ATS-optimized, plain text)
   - DOCX (editable, ATS-friendly)

**Why this exists**:
- **Problem**: Users don't know if their resume will actually pass ATS. They need validation.
- **Solution**: Simulate ATS parsing. Show exactly what recruiters' systems will see.
- **UX Rule**: Show the raw text ATS sees. Transparency = trust.

**What NOT to show**:
- Fake "ATS score" from unknown algorithm
- Guarantees ("100% ATS pass" - we can't guarantee this)
- Comparison to other users (privacy violation)

---

### Step 6: Export & Exit
**Purpose**: Let user leave with value, optional account creation

**Flow**:
1. **Export**:
   - Download optimized resume (PDF/TXT/DOCX)
   - Optional: Email copy to self
   - Optional: Save to account (if logged in)

2. **Optional account creation** (not required):
   - "Save your resume for future edits?"
   - Benefits: Version history, multiple resumes, faster re-optimization
   - Can skip: "No thanks, just download"

3. **Exit**:
   - Clear success message: "Resume optimized! Good luck with your applications."
   - Optional: "Optimize another resume" (if account created)
   - No upsells, no "share with friends", no newsletter signup pressure

**Why this exists**:
- **Problem**: Tools lock value behind accounts. Users feel trapped.
- **Solution**: Value delivered immediately. Account is convenience, not requirement.
- **UX Rule**: User should get full value without account. Account adds convenience, not features.

**Privacy**:
- If no account: Data deleted after 30 days
- If account: User controls data, can delete anytime
- Clear privacy policy link (GDPR-compliant)

---

## Flow Variations

### Anonymous User (No Account)
- All steps work identically
- Data stored temporarily (30-day auto-delete)
- Can create account at any time to save progress

### Returning User (With Account)
- Step 1: "Continue with saved resume" or "Start new"
- Step 2: Can load previous resume
- Step 4: Can compare versions (before/after)
- Step 6: Resume saved automatically

### Error Recovery
- If user closes browser: Resume state saved (localStorage)
- If parsing fails: Manual entry option
- If AI fails: Fallback to rule-based suggestions
- If export fails: Retry with different format

---

## UX Principles Applied

1. **Reduce anxiety**: No judgment, no scores without context, no pressure
2. **Show, don't tell**: Live preview, visual feedback, real-time updates
3. **Preserve agency**: Every change is optional, user controls pace
4. **Transparency**: Every suggestion has reasoning, every score has explanation
5. **Trust**: No dark patterns, no data selling, no fake guarantees
6. **Accessibility**: Keyboard navigation, screen reader support, color contrast
7. **Performance**: Fast parsing, progressive loading, optimistic UI updates

