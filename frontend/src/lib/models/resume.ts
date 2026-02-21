/**
 * 3-Layer Resume Model Architecture
 * 
 * Layer 1: ResumeContent   - Text only (AI can modify)
 * Layer 2: ResumeStructure - Hierarchy (never auto-reordered)
 * Layer 3: ResumeLayout    - Styling (only changed by template mode)
 */

// ============================================================================
// LAYER 1: RESUME CONTENT (AI-editable text)
// ============================================================================

export interface ResumeContent {
    summary?: string;
    bullets: Record<string, string>; // path -> text (e.g., "experience.0.bullets.2" -> "Built APIs...")
}

// ============================================================================
// LAYER 2: RESUME STRUCTURE (hierarchy, preserved)
// ============================================================================

export type SectionType = 'header' | 'summary' | 'experience' | 'education' | 'skills' | 'projects';

export interface Section {
    type: SectionType;
    title: string; // Display title (e.g., "Professional Experience")
    items: SectionItem[];
}

export type SectionItem = ExperienceItem | EducationItem | SkillItem | ProjectItem;

export interface ExperienceItem {
    type: 'experience';
    company: string;
    role: string;
    duration: string;
    location?: string;
    bullets: Bullet[];
}

export interface EducationItem {
    type: 'education';
    school: string;
    degree: string;
    duration?: string;
    location?: string;
    gpa?: string;
    bullets?: Bullet[];
}

export interface SkillItem {
    type: 'skill';
    category?: string; // Optional grouping (e.g., "Languages", "Frameworks")
    skills: string[];
}

export interface ProjectItem {
    type: 'project';
    name: string;
    details?: string;
    duration?: string;
    bullets: Bullet[];
}

export interface Bullet {
    id: string;        // Unique identifier for targeting
    text: string;      // Actual bullet text
    path: string;      // Structural path (e.g., "experience.0.bullets.2")
}

export interface ResumeStructure {
    sections: Section[];
}

// ============================================================================
// LAYER 3: RESUME LAYOUT (styling, template-controlled)
// ============================================================================

export type TemplateId = 'ats-canonical' | 'professional' | 'modern';

export interface ResumeLayout {
    template: TemplateId;
    fontSize: number;           // Base font size in points
    fontFamily: string;         // Font name (e.g., "Calibri", "Arial")
    margins: {
        top: number;
        right: number;
        bottom: number;
        left: number;
    };
    spacing: {
        section: number;          // Spacing between sections
        item: number;             // Spacing between items within section
        bullet: number;           // Spacing between bullets
    };
    colors: {
        primary: string;          // Headers, accents
        text: string;             // Body text
    };
}

// ============================================================================
// CANONICAL RESUME (combines all 3 layers)
// ============================================================================

export interface CanonicalResume {
    content: ResumeContent;
    structure: ResumeStructure;
    layout: ResumeLayout;
    metadata?: ResumeMetadata;
}

export interface ResumeMetadata {
    name?: string;
    contact?: {
        email?: string;
        phone?: string;
        linkedin?: string;
        github?: string;
        location?: string;
    };
    formatType?: 'pdf' | 'docx' | 'txt';
    layoutWarning?: string;     // Warning if PDF (analysis-only)
    structuralRisks?: string[]; // Detected parsing issues
}

// ============================================================================
// DEFAULT LAYOUT (ATS-safe)
// ============================================================================

export const DEFAULT_ATS_LAYOUT: ResumeLayout = {
    template: 'ats-canonical',
    fontSize: 11,
    fontFamily: 'Calibri',
    margins: {
        top: 0.75,
        right: 0.75,
        bottom: 0.75,
        left: 0.75,
    },
    spacing: {
        section: 12,
        item: 8,
        bullet: 4,
    },
    colors: {
        primary: '#000000',
        text: '#000000',
    },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generate structural path for a bullet
 */
export function generateBulletPath(sectionIndex: number, itemIndex: number, bulletIndex: number): string {
    return `section.${sectionIndex}.item.${itemIndex}.bullet.${bulletIndex}`;
}

/**
 * Extract content layer from structure
 */
export function extractContent(structure: ResumeStructure): ResumeContent {
    const bullets: Record<string, string> = {};

    structure.sections.forEach((section, sectionIdx) => {
        section.items.forEach((item, itemIdx) => {
            if ('bullets' in item && item.bullets) {
                item.bullets.forEach((bullet, bulletIdx) => {
                    const path = generateBulletPath(sectionIdx, itemIdx, bulletIdx);
                    bullets[path] = bullet.text;
                });
            }
        });
    });

    return { bullets };
}

/**
 * Validate that AI modifications only touch content layer
 */
export function validateContentOnlyChange(
    before: CanonicalResume,
    after: CanonicalResume
): { valid: boolean; violations: string[] } {
    const violations: string[] = [];

    // Check structure hasn't changed
    if (before.structure.sections.length !== after.structure.sections.length) {
        violations.push('Section count changed');
    }

    // Check layout hasn't changed (unless template mode)
    if (JSON.stringify(before.layout) !== JSON.stringify(after.layout)) {
        violations.push('Layout modified without template mode');
    }

    return {
        valid: violations.length === 0,
        violations,
    };
}
