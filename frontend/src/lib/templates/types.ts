export interface Experience {
    company: string;
    role: string;
    duration: string;
    location: string;
    bullets: string[];
}

export interface Education {
    school: string;
    degree: string;
    location: string;
    gpa?: string;
}

export interface Project {
    name: string;
    details: string;
    bullets: string[];
}

// --- Layer 2: ResumeStructure (Hierarchy) ---

export interface ResumeSection {
    type: 'experience' | 'education' | 'projects' | 'skills' | 'summary' | 'custom';
    title: string;
    items: any[]; // Specific types below
}

export interface ResumeStructure {
    sections: ResumeSection[];
}

export interface CanonicalResume {
    name: string;
    contact: {
        email: string;
        phone?: string;
        location?: string;
        linkedin?: string;
        github?: string;
    };
    summary?: string;
    experience: Experience[];
    education: Education[];
    skills: string[];
    projects?: Project[];
    certifications?: string[];
    structuralRisks?: string[];

    // The structured version for optimization
    structure: ResumeStructure;
}

export interface VisualPreset {
    fontFamily: "Times New Roman" | "Arial" | "Calibri";
    baseFontSize: 10 | 11 | 12;
    lineSpacing: 1.1 | 1.2 | 1.3;
}

export const VISUAL_PRESETS: { [key: string]: VisualPreset } = {
    professional: {
        fontFamily: "Arial",
        baseFontSize: 11,
        lineSpacing: 1.2
    },
    classic: {
        fontFamily: "Times New Roman",
        baseFontSize: 11,
        lineSpacing: 1.1
    },
    modern: {
        fontFamily: "Arial",
        baseFontSize: 10,
        lineSpacing: 1.2
    },
    comfortable: {
        fontFamily: "Calibri",
        baseFontSize: 12,
        lineSpacing: 1.3
    }
};
