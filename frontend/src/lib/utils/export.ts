import { jsPDF } from 'jspdf';
import { parseToCanonical } from '../templates/parser';
import { CanonicalResume, VISUAL_PRESETS, VisualPreset } from '../templates/types';

export function downloadAsTxt(text: string, filename: string = 'optimized-resume.txt') {
    const resume = parseToCanonical(text);
    let txt = `${resume.name.toUpperCase()}\n`;
    const contactText = [
        resume.contact.email,
        resume.contact.phone,
        resume.contact.location,
        resume.contact.linkedin,
        resume.contact.github
    ].filter(Boolean).join(' | ');
    txt += `${contactText}\n\n`;

    if (resume.summary) {
        txt += `SUMMARY\n${resume.summary}\n\n`;
    }

    txt += `WORK EXPERIENCE\n`;
    resume.experience.forEach(exp => {
        txt += `${exp.company} | ${exp.duration}\n`;
        if (exp.role) txt += `${exp.role}\n`;
        exp.bullets.forEach(b => txt += `• ${b}\n`);
        txt += `\n`;
    });

    if (resume.projects && resume.projects.length > 0) {
        txt += `PROJECTS\n`;
        resume.projects.forEach(proj => {
            txt += `${proj.name}\n`;
            proj.bullets.forEach(b => txt += `• ${b}\n`);
            txt += `\n`;
        });
    }

    txt += `EDUCATION\n`;
    resume.education.forEach(edu => {
        txt += `${edu.school} | ${edu.degree}\n\n`;
    });

    txt += `SKILLS\n${resume.skills.join(', ')}\n`;

    const element = document.createElement('a');
    const file = new Blob([txt], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

export function downloadAsPdf(text: string, presetId: string = 'classic', filename: string = 'optimized-resume.pdf') {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'pt', // Using points for fine control matching CSS
        format: 'a4',
    });

    const resume = parseToCanonical(text);
    const preset: VisualPreset = (VISUAL_PRESETS as any)[presetId] || VISUAL_PRESETS.classic;

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    const contentWidth = pageWidth - (margin * 2);

    let y = margin;
    const baseLineHeight = preset.baseFontSize * preset.lineSpacing;

    const fontMap: { [key: string]: string } = {
        "Times New Roman": "times",
        "Arial": "helvetica",
        "Calibri": "helvetica" // PDF default approx
    };
    const font = fontMap[preset.fontFamily] || "times";

    // Header
    doc.setFont(font, 'bold');
    doc.setFontSize(18);
    const name = resume.name.toUpperCase();
    const nameWidth = doc.getTextWidth(name);
    doc.text(name, (pageWidth - nameWidth) / 2, y + 18);
    y += 24;

    doc.setFont(font, 'normal');
    doc.setFontSize(preset.baseFontSize);
    const contactText = [
        resume.contact.email,
        resume.contact.phone,
        resume.contact.location,
        resume.contact.linkedin,
        resume.contact.github
    ].filter(Boolean).join(' | ');
    const contactWidth = doc.getTextWidth(contactText);
    doc.text(contactText, (pageWidth - contactWidth) / 2, y);
    y += 20;

    const renderSectionTitle = (title: string) => {
        if (y + 40 > pageHeight - margin) {
            doc.addPage();
            y = margin;
        }
        doc.setFont(font, 'bold');
        doc.setFontSize(preset.baseFontSize + 1);
        doc.text(title.toUpperCase(), margin, y);
        y += 4;
        doc.setLineWidth(1);
        doc.line(margin, y, pageWidth - margin, y);
        y += 12;
    };

    if (resume.summary) {
        renderSectionTitle('SUMMARY');
        doc.setFont(font, 'normal');
        const wrapped = doc.splitTextToSize(resume.summary, contentWidth);
        doc.text(wrapped, margin, y);
        y += (wrapped.length * baseLineHeight) + 8;
    }

    if (resume.experience.length > 0) {
        renderSectionTitle('WORK EXPERIENCE');
        resume.experience.forEach(exp => {
            if (y + 40 > pageHeight - margin) {
                doc.addPage();
                y = margin;
            }
            doc.setFont(font, 'bold');
            doc.text(exp.company, margin, y);
            const durWidth = doc.getTextWidth(exp.duration);
            doc.text(exp.duration, pageWidth - margin - durWidth, y);
            y += baseLineHeight;

            if (exp.role) {
                doc.setFont(font, 'italic');
                doc.text(exp.role, margin, y);
                y += baseLineHeight;
            }

            doc.setFont(font, 'normal');
            exp.bullets.forEach(bullet => {
                const wrapped = doc.splitTextToSize(bullet, contentWidth - 20);
                wrapped.forEach((line: string, i: number) => {
                    if (y + baseLineHeight > pageHeight - margin) {
                        doc.addPage();
                        y = margin;
                    }
                    if (i === 0) {
                        doc.text('•', margin + 5, y);
                    }
                    doc.text(line, margin + 15, y);
                    y += baseLineHeight;
                });
            });
            y += 6;
        });
    }

    if (resume.projects && resume.projects.length > 0) {
        renderSectionTitle('PROJECTS');
        resume.projects.forEach(proj => {
            if (y + 30 > pageHeight - margin) {
                doc.addPage();
                y = margin;
            }
            doc.setFont(font, 'bold');
            doc.text(proj.name, margin, y);
            y += baseLineHeight;

            doc.setFont(font, 'normal');
            proj.bullets.forEach(bullet => {
                const wrapped = doc.splitTextToSize(bullet, contentWidth - 20);
                wrapped.forEach((line: string, i: number) => {
                    if (y + baseLineHeight > pageHeight - margin) {
                        doc.addPage();
                        y = margin;
                    }
                    if (i === 0) {
                        doc.text('•', margin + 5, y);
                    }
                    doc.text(line, margin + 15, y);
                    y += baseLineHeight;
                });
            });
            y += 6;
        });
    }

    renderSectionTitle('EDUCATION');
    resume.education.forEach(edu => {
        if (y + 20 > pageHeight - margin) {
            doc.addPage();
            y = margin;
        }
        doc.setFont(font, 'bold');
        doc.text(edu.school, margin, y);
        y += baseLineHeight;
        doc.setFont(font, 'normal');
        doc.text(`${edu.degree} ${edu.gpa ? `(GPA: ${edu.gpa})` : ''}`, margin, y);
        y += baseLineHeight + 4;
    });

    if (resume.skills.length > 0) {
        renderSectionTitle('SKILLS');
        doc.setFont(font, 'normal');
        const wrapped = doc.splitTextToSize(resume.skills.join(', '), contentWidth);
        doc.text(wrapped, margin, y);
        y += (wrapped.length * baseLineHeight);
    }

    doc.save(filename);
}
