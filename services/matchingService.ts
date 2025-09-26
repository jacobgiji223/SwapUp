import type { User, Skill } from '../types';

// Simple list of English stop words. A more comprehensive list could be used.
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can\'t', 'cannot', 'could',
  'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during', 'each', 'few', 'for',
  'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s',
  'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s', 'i', 'i\'d', 'i\'ll', 'i\'m',
  'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself', 'let\'s', 'me', 'more', 'most', 'mustn\'t',
  'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours',
  'ourselves', 'out', 'over', 'own', 'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t',
  'so', 'some', 'such', 'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there',
  'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too',
  'under', 'until', 'up', 'very', 'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t',
  'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s',
  'with', 'won\'t', 'would', 'wouldn\'t', 'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself',
  'yourselves'
]);

/**
 * Tokenizes text: lowercases, removes punctuation, and filters out stop words.
 */
const tokenize = (text: string): string[] => {
    if (!text) return [];
    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, '') // remove punctuation
        .split(/\s+/) // split by whitespace
        .filter(word => word.length > 1 && !STOP_WORDS.has(word));
};

/**
 * Calculates Term Frequency (TF) for a term in a tokenized document.
 */
const calculateTf = (term: string, tokenizedDocument: string[]): number => {
    const termCount = tokenizedDocument.filter(t => t === term).length;
    return termCount / tokenizedDocument.length;
};

/**
 * Pre-calculates Inverse Document Frequency (IDF) for all terms in the vocabulary.
 */
const calculateIdfScores = (vocabulary: string[], tokenizedDocuments: string[][]): Map<string, number> => {
    const idfScores = new Map<string, number>();
    const docCount = tokenizedDocuments.length;

    for (const term of vocabulary) {
        const docsWithTerm = tokenizedDocuments.filter(doc => doc.includes(term)).length;
        // Add 1 to the denominator to avoid division by zero (smoothing)
        const idf = Math.log(docCount / (docsWithTerm + 1));
        idfScores.set(term, idf);
    }
    return idfScores;
};

/**
 * Creates a TF-IDF vector for a document.
 */
const createTfidfVector = (tokenizedDocument: string[], vocabulary: string[], idfScores: Map<string, number>): number[] => {
    const vector: number[] = [];
    for (const term of vocabulary) {
        const tf = calculateTf(term, tokenizedDocument);
        const idf = idfScores.get(term) || 0;
        vector.push(tf * idf);
    }
    return vector;
};

/**
 * Calculates the cosine similarity between two vectors.
 */
const cosineSimilarity = (vecA: number[], vecB: number[]): number => {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        magnitudeA += vecA[i] * vecA[i];
        magnitudeB += vecB[i] * vecB[i];
    }

    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);

    if (magnitudeA === 0 || magnitudeB === 0) {
        return 0;
    }

    return dotProduct / (magnitudeA * magnitudeB);
};


interface MatchedSkill extends Skill {
    matchScore: number;
}

/**
 * Finds the best skill matches for a user based on their offered skills using TF-IDF.
 * @param userSkills The skills offered by the current user.
 * @param allSkills All skills available on the platform.
 * @returns A list of skills sorted by relevance (match score), excluding the user's own skills.
 */
export const findBestMatches = (userSkills: Skill[], allSkills: Skill[]): MatchedSkill[] => {
    if (userSkills.length === 0 || allSkills.length < 2) {
        return [];
    }
    
    // 1. Create the user's "interest document" from their own skills.
    const userInterestText = userSkills.map(s => `${s.name} ${s.description}`).join(' ');
    const tokenizedUserInterest = tokenize(userInterestText);
    
    // 2. Create a corpus of documents from all available skills.
    // Filter out the user's own skills from the potential matches.
    const skillsToMatch = allSkills.filter(skill => !userSkills.some(userSkill => userSkill.id === skill.id));
    if (skillsToMatch.length === 0) {
        return [];
    }

    const corpus = skillsToMatch.map(skill => `${skill.name} ${skill.description}`);
    const tokenizedCorpus = corpus.map(tokenize);
    
    // 3. Build the vocabulary from all documents (user interest + corpus).
    const allTokenizedDocs = [tokenizedUserInterest, ...tokenizedCorpus];
    const vocabulary = Array.from(new Set(allTokenizedDocs.flat()));
    
    // 4. Calculate IDF scores for the entire corpus.
    const idfScores = calculateIdfScores(vocabulary, allTokenizedDocs);
    
    // 5. Create TF-IDF vector for the user.
    const userVector = createTfidfVector(tokenizedUserInterest, vocabulary, idfScores);
    
    // 6. Create TF-IDF vectors for each skill in the corpus and calculate similarity.
    const matchedSkills: MatchedSkill[] = [];
    for (let i = 0; i < skillsToMatch.length; i++) {
        const skill = skillsToMatch[i];
        const skillTokens = tokenizedCorpus[i];
        const skillVector = createTfidfVector(skillTokens, vocabulary, idfScores);
        
        const score = cosineSimilarity(userVector, skillVector);
        
        if (score > 0.01) { // Only include skills with some meaningful relevance
            matchedSkills.push({
                ...skill,
                matchScore: score
            });
        }
    }
    
    // 7. Sort skills by match score in descending order.
    return matchedSkills.sort((a, b) => b.matchScore - a.matchScore);
};