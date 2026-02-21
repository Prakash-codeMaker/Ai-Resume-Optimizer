# What NOT to Build (Anti-Patterns)

## Features That Break Trust

### 1. Auto-Writing Resumes
**What it is**: AI automatically rewrites entire sections without user approval

**Why it's bad**:
- Removes user agency
- Creates robotic, generic resumes
- User doesn't understand what changed
- Can't verify accuracy

**What to do instead**:
- Show suggestions, require approval
- Explain reasoning for each suggestion
- Allow user to edit suggestions before accepting

---

### 2. Adding Content User Didn't Write
**What it is**: AI adds skills, experiences, or achievements user doesn't have

**Why it's bad**:
- **Fraud**: User could be caught in interview
- **Legal risk**: Misrepresentation on resume
- **Trust violation**: User can't trust the tool
- **Recruiter backlash**: If caught, recruiter loses trust

**What to do instead**:
- **Never add content**: Only suggest rephrasing existing content
- **Validate suggestions**: Check that all words in suggestion exist in original resume
- **Explicit constraint**: System-level rule: "No new content"

---

### 3. Fake ATS Scores
**What it is**: Showing "ATS score: 95%" without explaining how it's calculated

**Why it's bad**:
- **Misleading**: User thinks resume will pass, but it might not
- **No transparency**: Can't verify if score is accurate
- **False confidence**: User stops optimizing when score is "good enough"

**What to do instead**:
- **Show breakdown**: Explain each component (keywords, format, structure)
- **Show methodology**: Explain how score is calculated
- **No guarantees**: Don't promise "100% ATS pass" (we can't guarantee this)
- **Real ATS simulation**: Show what ATS actually sees (extracted text)

---

### 4. Hidden Paywalls
**What it is**: Let user optimize resume, then lock export behind paywall

**Why it's bad**:
- **Betrayal**: User invested time, now can't get value
- **Dark pattern**: Deceptive, breaks trust
- **User anger**: Users will complain, leave bad reviews

**What to do instead**:
- **Free core features**: Always allow export (at least basic format)
- **Clear pricing**: Show pricing upfront, not after work is done
- **Value before pay**: User gets value even without paying

---

### 5. Data Selling
**What it is**: Selling user resumes to recruiters, job boards, or training data

**Why it's bad**:
- **Privacy violation**: User didn't consent
- **GDPR violation**: Illegal in EU
- **Trust violation**: User won't use tool if data is sold
- **Competitive disadvantage**: User's resume data helps competitors

**What to do instead**:
- **Explicit privacy policy**: "We never sell your data"
- **Opt-in only**: If using data for anything, require explicit consent
- **Data deletion**: User can delete all data immediately
- **Anonymization**: If using for analytics, fully anonymize

---

### 6. Required Social Login
**What it is**: Force user to sign in with Google/LinkedIn to use tool

**Why it's bad**:
- **Friction**: Reduces conversion (users leave)
- **Privacy concern**: Users don't want to link accounts
- **Not necessary**: Resume optimization doesn't need social login

**What to do instead**:
- **Optional login**: Allow anonymous use
- **Email optional**: Don't require email for core features
- **Progressive enhancement**: Account adds convenience, not features

---

## Features That Cause ATS Failure

### 1. Over-Optimization (Keyword Stuffing)
**What it is**: Adding keywords 10+ times, making resume unreadable

**Why it's bad**:
- **ATS flags**: Modern ATS detects keyword stuffing
- **Human rejection**: Recruiter sees obvious manipulation
- **Readability**: Resume becomes unreadable

**What to do instead**:
- **Natural density**: Recommend 2-4 occurrences per keyword (optimal)
- **Context matters**: Keywords should be in context, not random
- **Warn user**: "Keyword 'Python' appears 8 times. Optimal: 2-4."

---

### 2. Complex Formatting
**What it is**: Tables, columns, graphics, headers/footers

**Why it's bad**:
- **ATS can't parse**: Tables become jumbled text
- **Graphics ignored**: Images/logos are invisible to ATS
- **Headers/footers lost**: ATS might miss contact info in header

**What to do instead**:
- **Simple format**: Single column, clear sections
- **No tables**: Use bullet points, not tables
- **No graphics**: Text only
- **Validate format**: Check for ATS-unfriendly elements, warn user

---

### 3. Non-Standard Section Names
**What it is**: Creative section names like "My Journey" instead of "Experience"

**Why it's bad**:
- **ATS doesn't recognize**: ATS looks for "Experience", "Education", etc.
- **Missed content**: ATS might skip non-standard sections

**What to do instead**:
- **Standard sections**: Recommend "Experience", "Education", "Skills"
- **Detect non-standard**: Warn user if section name is non-standard
- **Suggest alternatives**: "Consider renaming 'My Journey' to 'Experience'"

---

### 4. Missing Contact Information
**What it is**: Contact info in header/footer (lost in ATS parsing) or missing entirely

**Why it's bad**:
- **ATS requirement**: ATS needs contact info to parse resume
- **Recruiter can't contact**: Even if resume passes, recruiter can't reach out

**What to do instead**:
- **Validate contact**: Check for name, email, phone (at minimum)
- **Warn if missing**: "Contact information is missing or unclear"
- **Recommend placement**: "Place contact info at top of resume, not in header"

---

### 5. Inconsistent Date Formats
**What it is**: Mixing "Jan 2020", "01/2020", "2020-01", etc.

**Why it's bad**:
- **ATS confusion**: ATS might not parse dates correctly
- **Sorting issues**: ATS can't sort experiences by date

**What to do instead**:
- **Standardize format**: Recommend "MMM YYYY" (e.g., "Jan 2020")
- **Detect inconsistencies**: Warn user if dates are inconsistent
- **Auto-fix option**: Offer to standardize all dates

---

## Features That Create Recruiter Backlash

### 1. Generic, Robotic Resumes
**What it is**: All resumes look the same, sound the same (AI-generated)

**Why it's bad**:
- **Recruiter fatigue**: Recruiters see 100 identical resumes
- **No differentiation**: User blends in, doesn't stand out
- **Suspicion**: Recruiter suspects AI-generated resume, rejects it

**What to do instead**:
- **Preserve voice**: Maintain user's writing style
- **Minimal changes**: Suggest small improvements, not rewrites
- **Tone analysis**: Detect and preserve user's tone (formal, casual, etc.)

---

### 2. Over-Optimized Resumes
**What it is**: Resume is clearly optimized (keyword stuffing, perfect formatting)

**Why it's bad**:
- **Obvious manipulation**: Recruiter sees through optimization
- **Lack of authenticity**: Resume feels fake, not genuine
- **Rejection**: Recruiter rejects for being "too perfect"

**What to do instead**:
- **Balance**: Optimize for ATS, but keep human feel
- **Natural language**: Suggestions should sound natural, not robotic
- **Warn user**: "Resume is highly optimized. Consider adding personal touches."

---

### 3. False Claims
**What it is**: Resume claims skills/experiences user doesn't have (AI hallucination)

**Why it's bad**:
- **Interview failure**: User can't answer questions about claimed skills
- **Reputation damage**: User and tool both lose credibility
- **Legal risk**: Misrepresentation on resume

**What to do instead**:
- **Never add content**: System-level constraint
- **Validate suggestions**: Check that all content exists in original resume
- **User verification**: User must verify all changes

---

### 4. One-Size-Fits-All
**What it is**: Same optimization for entry-level and executive resumes

**Why it's bad**:
- **Inappropriate**: Entry-level resume shouldn't look like executive resume
- **Mismatch**: Resume doesn't match user's level
- **Rejection**: Recruiter rejects for being wrong level

**What to do instead**:
- **Segment-aware**: Different optimization for different levels
- **User input**: Ask user's experience level, optimize accordingly
- **Adaptive**: Adjust suggestions based on resume content

---

## Features That Kill Long-Term Adoption

### 1. No Value Without Account
**What it is**: User can't use tool without creating account

**Why it's bad**:
- **Friction**: Users leave before trying
- **Skepticism**: Users don't trust tools that require sign-up
- **Low conversion**: Fewer users try, fewer convert

**What to do instead**:
- **Anonymous mode**: Full functionality without account
- **Progressive enhancement**: Account adds convenience (save, history), not features
- **Try before commit**: User gets value, then decides if they want account

---

### 2. Slow Performance
**What it is**: Takes 30+ seconds to parse resume or generate suggestions

**Why it's bad**:
- **User abandonment**: Users leave if it's too slow
- **Frustration**: Slow = broken (in user's mind)
- **Low retention**: Users don't return if experience is slow

**What to do instead**:
- **Fast feedback**: Show progress immediately (parsing status)
- **Optimistic UI**: Show results before they're ready (skeleton screens)
- **Background processing**: Queue slow tasks, don't block UI
- **Caching**: Cache results to avoid re-processing

---

### 3. Overwhelming UI
**What it is**: Show 50 suggestions at once, complex interface

**Why it's bad**:
- **Paralysis**: Too many choices = no action
- **Anxiety**: User feels overwhelmed, leaves
- **Low completion**: Users don't finish optimization

**What to do instead**:
- **Progressive disclosure**: Show top 10, "Show more" for rest
- **Grouping**: Group suggestions by category
- **Priority**: Show most impactful first
- **Simple UI**: Clean, minimal, focused

---

### 4. No Undo/Redo
**What it is**: User can't revert changes, must start over

**Why it's bad**:
- **Fear**: User afraid to make changes (can't undo)
- **Frustration**: Accidentally accepted wrong suggestion, stuck
- **Low experimentation**: User doesn't try different options

**What to do instead**:
- **Undo/redo**: Full history of changes
- **Version comparison**: Compare versions, revert to any
- **Change log**: Show all changes, allow reverting individual changes

---

### 5. No Export Options
**What it is**: Only export as PDF, or export locked behind paywall

**Why it's bad**:
- **Incompatibility**: User needs DOCX for further editing
- **Lock-in**: User can't use resume elsewhere
- **Frustration**: User did work, can't use result

**What to do instead**:
- **Multiple formats**: PDF (human-readable), TXT (ATS-optimized), DOCX (editable)
- **Always free**: Core export should be free
- **No watermarks**: Don't add watermarks to free exports

---

### 6. No Explanation
**What it is**: Suggestions without reasoning, scores without explanation

**Why it's bad**:
- **No learning**: User doesn't understand why changes are needed
- **No trust**: User can't verify if suggestions are correct
- **No improvement**: User makes same mistakes in future

**What to do instead**:
- **Explain everything**: Every suggestion has reasoning
- **Show impact**: "This change increases keyword match by +5%"
- **Educational**: Help user learn, not just optimize

---

## Implementation Anti-Patterns

### 1. No Error Handling
**What it is**: App crashes on errors, no user-friendly messages

**Why it's bad**:
- **Bad UX**: User sees technical errors
- **No recovery**: User can't continue after error
- **Lost trust**: App feels broken

**What to do instead**:
- **Graceful degradation**: Fallback to rule-based if AI fails
- **User-friendly errors**: "We couldn't parse your resume. Try a different format."
- **Retry options**: Allow user to retry failed operations

---

### 2. No Validation
**What it is**: Accept any input, crash on invalid data

**Why it's bad**:
- **Security risk**: Malicious input could exploit vulnerabilities
- **Bad data**: Invalid resumes break downstream processing
- **User frustration**: User doesn't know what went wrong

**What to do instead**:
- **Validate all inputs**: Zod schemas for API requests
- **File validation**: Check file type, size, format
- **Clear errors**: Tell user exactly what's wrong

---

### 3. No Monitoring
**What it is**: No logs, no error tracking, no metrics

**Why it's bad**:
- **Blind**: Don't know when things break
- **No debugging**: Can't fix issues without logs
- **No optimization**: Can't improve without metrics

**What to do instead**:
- **Structured logging**: Log all important events
- **Error tracking**: Sentry for exceptions
- **Metrics**: Track performance, usage, errors

---

### 4. Hard-Coded Values
**What it is**: API keys, URLs, limits hard-coded in code

**Why it's bad**:
- **Security risk**: Keys exposed in code
- **No flexibility**: Can't change without code change
- **Environment issues**: Different values for dev/staging/prod

**What to do instead**:
- **Environment variables**: All config via env vars
- **Secrets management**: Use secret management service (AWS Secrets Manager, etc.)
- **Config files**: Separate config for each environment

---

## Summary: The Golden Rules

1. **Never add content user didn't write**
2. **Never auto-apply changes** (always require approval)
3. **Always explain why** (transparency builds trust)
4. **Always allow undo** (user needs control)
5. **Always provide value without account** (reduce friction)
6. **Never sell user data** (privacy first)
7. **Never lock core features behind paywall** (value before pay)
8. **Always preserve user's voice** (don't make resumes robotic)
9. **Always validate and handle errors** (graceful degradation)
10. **Always monitor and log** (observability is critical)

These rules ensure the product is trustworthy, useful, and sustainable.

