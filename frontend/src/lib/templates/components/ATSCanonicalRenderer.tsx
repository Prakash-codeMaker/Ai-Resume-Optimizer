import React from 'react';
import { CanonicalResume, VisualPreset } from '../types';

interface Props {
    resume: CanonicalResume;
    preset: VisualPreset;
}

export function ATSCanonicalRenderer({ resume, preset }: Props) {
    // Jobbie-style resume template - exact match to their design
    const containerStyle: React.CSSProperties = {
        fontFamily: preset.fontFamily + ', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: `${preset.baseFontSize}pt`,
        lineHeight: 1.4,
        color: '#000000',
        backgroundColor: '#ffffff',
        width: '100%',
        maxWidth: '850px',
        margin: '0 auto',
        padding: '40px 50px',
        textAlign: 'left',
        minHeight: '1056px'
    };

    const nameStyle: React.CSSProperties = {
        fontSize: '36pt',
        fontWeight: '700',
        textAlign: 'center',
        margin: '0 0 12px 0',
        color: '#000000',
        letterSpacing: '0.02em'
    };

    const contactContainerStyle: React.CSSProperties = {
        textAlign: 'center',
        fontSize: '9.5pt',
        color: '#000000',
        marginBottom: '20px',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '12px',
        alignItems: 'center'
    };

    const contactItemStyle: React.CSSProperties = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px'
    };

    const sectionHeaderStyle: React.CSSProperties = {
        fontSize: '11pt',
        fontWeight: '700',
        textTransform: 'uppercase',
        color: '#001f54', // Dark blue like Jobbie
        marginTop: '18px',
        marginBottom: '8px',
        letterSpacing: '0.05em',
        borderBottom: '3px solid #000000',
        paddingBottom: '3px'
    };

    const summaryTextStyle: React.CSSProperties = {
        fontSize: `${preset.baseFontSize}pt`,
        lineHeight: '1.5',
        color: '#000000',
        marginBottom: '0'
    };

    const companyRowStyle: React.CSSProperties = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginTop: '12px',
        marginBottom: '2px'
    };

    const companyNameStyle: React.CSSProperties = {
        fontSize: `${preset.baseFontSize + 1}pt`,
        fontWeight: '700',
        color: '#000000'
    };

    const dateStyle: React.CSSProperties = {
        fontSize: '9.5pt',
        fontStyle: 'italic',
        color: '#000000'
    };

    const roleTitleStyle: React.CSSProperties = {
        fontSize: `${preset.baseFontSize}pt`,
        fontStyle: 'italic',
        color: '#000000',
        marginBottom: '6px'
    };

    const locationRightStyle: React.CSSProperties = {
        fontSize: '9.5pt',
        fontStyle: 'italic',
        color: '#000000'
    };

    const bulletListStyle: React.CSSProperties = {
        paddingLeft: '18px',
        margin: '0 0 8px 0',
        listStyleType: 'disc'
    };

    const bulletItemStyle: React.CSSProperties = {
        marginBottom: '4px',
        lineHeight: '1.5',
        color: '#000000'
    };

    const projectHeaderStyle: React.CSSProperties = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginTop: '12px',
        marginBottom: '2px'
    };

    const projectNameStyle: React.CSSProperties = {
        fontSize: `${preset.baseFontSize + 1}pt`,
        fontWeight: '700',
        color: '#000000',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px'
    };

    const techStackStyle: React.CSSProperties = {
        fontSize: '9.5pt',
        fontStyle: 'italic',
        color: '#000000',
        marginBottom: '6px'
    };

    const skillCategoryStyle: React.CSSProperties = {
        marginBottom: '8px',
        lineHeight: '1.6'
    };

    const skillCategoryLabelStyle: React.CSSProperties = {
        fontWeight: '700',
        color: '#000000',
        fontSize: `${preset.baseFontSize}pt`
    };

    const skillCategoryTextStyle: React.CSSProperties = {
        fontWeight: '400',
        color: '#000000'
    };

    const educationDegreeStyle: React.CSSProperties = {
        fontSize: `${preset.baseFontSize}pt`,
        fontStyle: 'italic',
        color: '#000000',
        marginTop: '2px'
    };

    const contactText = [
        resume.contact.phone && `📞 ${resume.contact.phone}`,
        resume.contact.email && `✉️ ${resume.contact.email}`,
        resume.contact.location && `📍 ${resume.contact.location}`,
        resume.contact.linkedin && `🔗 LinkedIn`,
        resume.contact.github && `💻 GitHub`
    ].filter(Boolean);

    // Group skills by category if they contain colons, otherwise show as badges
    const hasSkillCategories = resume.skills.some(s => s.includes(':'));

    return (
        <div style={containerStyle} className="ats-resume-preview bg-white text-black overflow-y-auto max-h-[1200px] custom-scrollbar">
            {/* Header - Centered Name + Contact */}
            <header>
                <h1 style={nameStyle}>{resume.name}</h1>
                <div style={contactContainerStyle}>
                    {contactText.map((item, i) => (
                        <span key={i} style={contactItemStyle}>{item}</span>
                    ))}
                </div>
            </header>

            {/* Summary */}
            {resume.summary && (
                <section>
                    <h2 style={sectionHeaderStyle}>SUMMARY</h2>
                    <p style={summaryTextStyle}>{resume.summary}</p>
                </section>
            )}

            {/* Skills - Jobbie style with categories */}
            {resume.skills.length > 0 && (
                <section>
                    <h2 style={sectionHeaderStyle}>SKILLS</h2>
                    {hasSkillCategories ? (
                        // Categorized skills like Jobbie
                        <div>
                            {resume.skills.map((skill, i) => {
                                if (skill.includes(':')) {
                                    const [label, ...rest] = skill.split(':');
                                    return (
                                        <div key={i} style={skillCategoryStyle}>
                                            <span style={skillCategoryLabelStyle}>{label}:</span>
                                            <span style={skillCategoryTextStyle}> {rest.join(':')}</span>
                                        </div>
                                    );
                                }
                                return null;
                            }).filter(Boolean)}
                        </div>
                    ) : (
                        // Fallback: comma-separated list
                        <p style={summaryTextStyle}>{resume.skills.join(', ')}</p>
                    )}
                </section>
            )}

            {/* Work Experience */}
            {resume.experience.length > 0 && (
                <section>
                    <h2 style={sectionHeaderStyle}>WORK EXPERIENCE</h2>
                    {resume.experience.map((exp, i) => (
                        <div key={i}>
                            <div style={companyRowStyle}>
                                <span style={companyNameStyle}>{exp.company}</span>
                                <span style={dateStyle}>{exp.duration}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                <div style={roleTitleStyle}>{exp.role}</div>
                                {exp.location && <div style={locationRightStyle}>{exp.location}</div>}
                            </div>
                            <ul style={bulletListStyle}>
                                {exp.bullets.map((bullet, j) => (
                                    <li key={j} style={bulletItemStyle}>{bullet}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </section>
            )}

            {/* Projects */}
            {resume.projects && resume.projects.length > 0 && (
                <section>
                    <h2 style={sectionHeaderStyle}>PROJECTS</h2>
                    {resume.projects.map((proj, i) => (
                        <div key={i}>
                            <div style={projectHeaderStyle}>
                                <div style={projectNameStyle}>
                                    {proj.name}
                                    <span style={{ fontSize: '10pt', color: '#0066cc' }}>🔗</span>
                                </div>
                                <span style={dateStyle}>{proj.details || ''}</span>
                            </div>
                            <div style={techStackStyle}>Technologies: {proj.bullets[0] || ''}</div>
                            <ul style={bulletListStyle}>
                                {proj.bullets.slice(1).map((bullet, j) => (
                                    <li key={j} style={bulletItemStyle}>{bullet}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </section>
            )}

            {/* Education */}
            {resume.education.length > 0 && (
                <section>
                    <h2 style={sectionHeaderStyle}>EDUCATION</h2>
                    {resume.education.map((edu, i) => (
                        <div key={i} style={{ marginBottom: '8px' }}>
                            <div style={{ fontWeight: '700', fontSize: `${preset.baseFontSize}pt`, color: '#000000' }}>
                                {edu.degree}
                            </div>
                            <div style={educationDegreeStyle}>
                                {edu.school}{edu.gpa && `, GPA: ${edu.gpa}`}
                            </div>
                        </div>
                    ))}
                </section>
            )}
        </div>
    );
}
