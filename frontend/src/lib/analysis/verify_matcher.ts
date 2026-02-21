import { extractKeywords, calculateScore } from './matcher';
import { calculateImpactScore } from './scoring';

const testCases = [
    {
        name: "C++ Preservation",
        input: "Looking for a C++ developer with OOP skills.",
        expected: ["c++", "developer", "oop"]
    },
    {
        name: "Keyword Frequency Ranking",
        resume: "I have skills in React.",
        jd: "React React React Node SQL",
        verify: (result: any) => {
            // "React" appears 3 times, should be prioritized or at least exist
            return result.allKeywords.includes("React") && result.missingKeywords[0] === "Node" || result.missingKeywords[0] === "SQL";
        }
    },
    {
        name: "Action Verb Impact",
        input: "Developed a distributed system. Spearheaded the architecture.",
        verify: (score: number) => score > 10 // Should catch Developed and Spearheaded
    },
    {
        name: "Quantified Metric Impact",
        input: "Reduced latency by 45%. Increased revenue by $1M.",
        verify: (score: number) => score > 20 // Should catch % and $ with numbers
    }
];

console.log("🔍 Verifying Enhancements (2026 Best Practices)...\n");

let passed = 0;
let total = 0;

testCases.forEach(test => {
    console.log(`Test: ${test.name}`);

    if (test.input) {
        if (test.name.includes("Impact")) {
            const score = calculateImpactScore(test.input);
            const success = test.verify ? test.verify(score) : true;
            console.log(`  Input: "${test.input}"`);
            console.log(`  Impact Score: ${score}`);
            if (success) { passed++; console.log("  [PASS]"); }
            else { console.log("  [FAIL]"); }
        } else {
            const result = extractKeywords(test.input);
            const success = test.expected?.every(exp => result.includes(exp));
            if (success) { passed++; console.log("  [PASS]"); }
            else { console.log("  [FAIL]"); }
        }
    } else if (test.resume && test.jd) {
        const result = calculateScore(test.resume, test.jd);
        const success = test.verify(result);
        console.log(`  JD: "${test.jd}"`);
        console.log(`  Missing Ranked: ${JSON.stringify(result.missingKeywords)}`);
        if (success) { passed++; console.log("  [PASS]"); }
        else { console.log("  [FAIL]"); }
    }

    console.log("");
    total++;
});

console.log(`Summary: ${passed}/${total} tests passed.`);
