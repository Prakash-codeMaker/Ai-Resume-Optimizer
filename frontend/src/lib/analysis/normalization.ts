export const CONCEPT_CLUSTERS: Record<string, string> = {
    // Frontend
    'reactjs': 'React',
    'react.js': 'React',
    'react': 'React',
    'nextjs': 'Next.js',
    'next.js': 'Next.js',
    'vuejs': 'Vue.js',
    'vue.js': 'Vue.js',
    'angularjs': 'Angular',
    'typescript': 'TypeScript',
    'ts': 'TypeScript',
    'javascript': 'JavaScript',
    'js': 'JavaScript',
    'html5': 'HTML',
    'css3': 'CSS',

    // Backend
    'nodejs': 'Node.js',
    'node.js': 'Node.js',
    'expressjs': 'Express.js',
    'express.js': 'Express.js',
    'python3': 'Python',
    'django': 'Django',
    'flask': 'Flask',
    'java': 'Java',
    'springboot': 'Spring Boot',
    'spring boot': 'Spring Boot',
    'c#': 'C#',
    'dotnet': '.NET',
    '.net': '.NET',
    'c++': 'C++',
    'golang': 'Go',
    'go': 'Go',

    // Cloud & DevOps
    'aws': 'AWS',
    'amazon web services': 'AWS',
    'gcp': 'GCP',
    'google cloud': 'GCP',
    'azure': 'Azure',
    'docker': 'Docker',
    'kubernetes': 'Kubernetes',
    'k8s': 'Kubernetes',
    'ci/cd': 'CI/CD',
    'cicd': 'CI/CD',
    'jenkins': 'Jenkins',
    'github actions': 'GitHub Actions',

    // Database
    'postgresql': 'PostgreSQL',
    'postgres': 'PostgreSQL',
    'mongodb': 'MongoDB',
    'mongo': 'MongoDB',
    'mysql': 'MySQL',
    'redis': 'Redis',
    'dynamodb': 'DynamoDB',

    // Concepts
    'rest api': 'REST APIs',
    'restful api': 'REST APIs',
    'graphql': 'GraphQL',
    'microservices': 'Microservices',
    'distributed systems': 'Distributed Systems',
    'system design': 'System Design',
    'agile': 'Agile',
    'scrum': 'Scrum',
    'unit testing': 'Testing',
    'integration testing': 'Testing',
    'jest': 'Jest',
    'cypress': 'Cypress'
};

export const STOP_WORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
    'can', 'could', 'will', 'would', 'shall', 'should', 'may', 'might', 'must',
    'i', 'you', 'he', 'she', 'it', 'we', 'they',
    'this', 'that', 'these', 'those',
    'what', 'which', 'who', 'whom',
    'when', 'where', 'why', 'how',
    'as', 'if', 'so', 'than',
    'about', 'above', 'across', 'after', 'against', 'along', 'around', 'before', 'behind', 'below', 'beneath', 'beside', 'between', 'beyond',
    'experience', 'work', 'job', 'role', 'position', 'responsibilities', 'requirements', 'qualifications', 'skills',
    'team', 'environment', 'company', 'candidate', 'applicant', 'opportunity', 'year', 'years', 'month', 'months',
    'proficient', 'proficiency', 'knowledge', 'understanding', 'familiarity', 'ability', 'capable', 'proven',
    'excellent', 'strong', 'good', 'demonstrated', 'successful', 'track', 'record', 'highly', 'motivated',
    'looking', 'seeking', 'passionate', 'driven', 'detail-oriented', 'oriented', 'communication', 'interpersonal'
]);

/**
 * Normalizes a raw keyword into a canonical concept.
 * e.g. "react.js" -> "React"
 */
export function normalizeConcept(keyword: string): string {
    const lower = keyword.toLowerCase().trim();
    if (CONCEPT_CLUSTERS[lower]) {
        return CONCEPT_CLUSTERS[lower];
    }
    // Return original if no cluster found, but capitalized first letter for consistency
    return keyword.length > 2 ? keyword.charAt(0).toUpperCase() + keyword.slice(1) : keyword;
}

/**
 * Checks if a word is a stop word or generic filler.
 */
export function isStopWord(word: string): boolean {
    return STOP_WORDS.has(word.toLowerCase());
}
