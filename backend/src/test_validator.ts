import { validateAIOutput } from './services/validation/aiOutputValidator.js';

const originalResume = "Led development of a high-traffic e-commerce platform using React and Node.js. Spearheaded team of 5 engineers to deliver features on schedule.";

const suggestions = [
    {
        id: '1',
        targetPath: 'exp.0.bullets.0',
        original: "Led development of a high-traffic e-commerce platform using React and Node.js.",
        suggested: "Spearheaded development of a high-traffic React and Node.js e-commerce platform.",
        keyword: "React",
        explanation: "Improving impact.",
        whyItHelps: "Better visibility.",
        confidence: "high"
    },
    {
        id: '2',
        targetPath: 'exp.0.bullets.1',
        original: "Spearheaded team of 5 engineers to deliver features on schedule.",
        suggested: "Directed team of 5 engineers to deliver key software features on schedule.",
        keyword: "software",
        explanation: "Adding keyword.",
        whyItHelps: "ATS match.",
        confidence: "high"
    }
];

console.log("Starting Validator Test...");

suggestions.forEach(s => {
    const result = validateAIOutput(s, originalResume);
    console.log(`Suggestion ${s.id}: ${result.isValid ? "✅ VALID" : "❌ REJECTED"}`);
    if (!result.isValid) {
        console.log("Violations:", result.violations);
    }
});
