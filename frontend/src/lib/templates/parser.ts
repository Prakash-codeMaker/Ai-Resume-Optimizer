import { CanonicalResume, Experience, Education, Project } from './types';

export function parseToCanonical(text: string): CanonicalResume {
    // Some PDF extractions come as one giant block without proper newlines
    let processedText = text;
    if (!text.includes('\n') || text.split('\n').length < 5) {
        // Heuristic: Inject newlines before common section headers if missing
        const sectionPattern = /(EXPERIENCE|EDUCATION|SKILLS|PROJECTS|SUMMARY|WORK HISTORY|CONTACT)/gi;
        processedText = text.replace(sectionPattern, (match) => `\n${match}\n`);
    }

    const lines = processedText.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    // If first line is too long, it's likely not the name
    let name = 'Resume';
    if (lines[0] && lines[0].length < 60) {
        name = lines[0].replace(/[|:;]/g, '').trim();
    }

    const resume: CanonicalResume = {
        name,
        contact: { email: '' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        structure: { sections: [] }
    };

    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;

    // Contact info extraction
    lines.slice(0, 10).forEach(line => {
        const emailMatch = line.match(emailRegex);
        if (emailMatch) resume.contact.email = emailMatch[0];

        const phoneMatch = line.match(phoneRegex);
        if (phoneMatch) resume.contact.phone = phoneMatch[0];

        if (line.toLowerCase().includes('linkedin.com')) resume.contact.linkedin = line;
        if (line.toLowerCase().includes('github.com')) resume.contact.github = line;
    });

    // Enhanced Heuristic extraction
    let currentSection = '';

    // Some resumes have sections on the same line. Let's try to normalize them.
    const sections = ['EXPERIENCE', 'EDUCATION', 'SKILLS', 'PROJECTS', 'SUMMARY', 'WORK'];

    lines.forEach((line) => {
        const upperLine = line.toUpperCase();

        // Detect section change
        let detected = false;
        sections.forEach(sec => {
            if (upperLine.startsWith(sec) || (upperLine.includes(sec) && line.length < 30)) {
                currentSection = sec === 'WORK' ? 'EXPERIENCE' : sec;
                detected = true;
            }
        });

        if (detected) return;

        if (currentSection === 'EXPERIENCE') {
            if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
                if (resume.experience.length > 0) {
                    resume.experience[resume.experience.length - 1].bullets.push(line.substring(1).trim());
                }
            } else if (line.length > 5) {
                // If line contains a year, might be a duration or a new job
                const hasDate = /\d{4}/.test(line);
                if (hasDate && resume.experience.length > 0 && !resume.experience[resume.experience.length - 1].duration) {
                    resume.experience[resume.experience.length - 1].duration = line;
                } else {
                    resume.experience.push({
                        company: line.split(/[:|-]/)[0].trim(),
                        role: line.includes(':') ? line.split(':')[1].trim() : '',
                        duration: '',
                        location: '',
                        bullets: []
                    });
                }
            }
        } else if (currentSection === 'EDUCATION') {
            if (line.toLowerCase().includes('gpa')) {
                if (resume.education.length > 0) resume.education[resume.education.length - 1].gpa = line.match(/[\d.]+/)?.[0];
            } else {
                resume.education.push({ school: line, degree: '', location: '' });
            }
        } else if (currentSection === 'SKILLS') {
            const parts = line.split(/[,:|•*-]/).map(p => p.trim()).filter(p => p.length > 1);
            resume.skills.push(...parts);
        } else if (currentSection === 'PROJECTS') {
            if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
                if (resume.projects && resume.projects.length > 0) {
                    resume.projects[resume.projects.length - 1].bullets.push(line.substring(1).trim());
                }
            } else {
                resume.projects?.push({ name: line, details: '', bullets: [] });
            }
        } else if (currentSection === 'SUMMARY') {
        }
    });

    // --- Layer 2: Build Structure (Structured JSON) ---
    // This allows optimization to target specific items without losing hierarchy
    resume.structure.sections = [
        {
            type: 'summary',
            title: 'Professional Summary',
            items: resume.summary ? [resume.summary] : []
        },
        {
            type: 'experience',
            title: 'Experience',
            items: resume.experience
        },
        {
            type: 'projects',
            title: 'Projects',
            items: resume.projects || []
        },
        {
            type: 'education',
            title: 'Education',
            items: resume.education
        },
        {
            type: 'skills',
            title: 'Skills',
            items: resume.skills
        }
    ];

    // Cleanup
    resume.skills = Array.from(new Set(resume.skills));

    // --- Layer 1: Parse Safety (Structural Risks) ---
    const risks: string[] = [];

    // Detect multi-column or table risks (lots of horizontal whitespace)
    const tableLikeLines = lines.filter(l => l.includes('    ') || l.includes('\t'));
    if (tableLikeLines.length > 5) {
        risks.push("Likely multi-column or table layout detected. FIX: Switch to a single-column layout to ensure your project dates and skills are read in the correct order.");
    }

    // Detect missing core sections
    if (resume.experience.length === 0) risks.push("Work Experience section missing or unparsed. FIX: Use a standard heading like 'Professional Experience' and ensure bullets start with a standard character like '•'.");
    if (resume.skills.length < 3) risks.push("Very few skills detected. FIX: List your technical skills clearly using commas or bullets so recruiters can find you in searches.");

    // Detect non-standard symbols
    if (/[^\x00-\x7F]/.test(text) && !/[•\-\*]/.test(text)) {
        risks.push("Non-standard symbols detected. FIX: Ensure your bullet points use standard characters like '•' or '-' for best compatibility with older systems.");
    }

    resume.structuralRisks = risks;
    return resume;
}

/**
 * Surgically replaces content in raw text based on a structural path.
 * This ensures we don't destroy surrounding context or multiple identical strings.
 */
export function replaceByPath(text: string, path: string, newValue: string): string {
    const lines = text.split('\n');
    const [section, indexStr, _bullets, bulletIndexStr] = path.split('.');
    const targetJobIndex = parseInt(indexStr);
    const targetBulletIndex = parseInt(bulletIndexStr);

    let currentSection = '';
    let currentJobIndexInSection = -1;
    let currentBulletIndexInJob = -1;

    const targetSection = section.toUpperCase();
    const sections = ['EXPERIENCE', 'EDUCATION', 'SKILLS', 'PROJECTS', 'SUMMARY', 'WORK'];

    const newLines = lines.map((line) => {
        const upperLine = line.toUpperCase();

        // Detect section change
        let isSectionHeader = false;
        sections.forEach(sec => {
            if (upperLine.startsWith(sec) || (upperLine.includes(sec) && line.length < 30)) {
                currentSection = sec === 'WORK' ? 'EXPERIENCE' : sec;
                currentJobIndexInSection = -1; // Reset job index for new section
                isSectionHeader = true;
            }
        });

        if (isSectionHeader) return line;

        if (currentSection === targetSection) {
            // Check for a new "Job" or "Project" (a line that isn't a bullet but has content)
            const isBullet = line.startsWith('•') || line.startsWith('-') || line.startsWith('*');

            if (!isBullet && line.trim().length > 3) {
                // Heuristic: If it's not a bullet and not a date, it might be a new job header
                // However, we need to be careful not to skip duration lines.
                // In our parser, jobs are created for lines > 5 chars that aren't dates.
                const hasDate = /\d{4}/.test(line);
                if (!hasDate) {
                    currentJobIndexInSection++;
                    currentBulletIndexInJob = -1; // Reset bullet index for new job
                }
            } else if (isBullet) {
                currentBulletIndexInJob++;

                if (currentJobIndexInSection === targetJobIndex && currentBulletIndexInJob === targetBulletIndex) {
                    const symbol = line[0];
                    return `${symbol} ${newValue}`;
                }
            }
        }

        return line;
    });

    return newLines.join('\n');
}
