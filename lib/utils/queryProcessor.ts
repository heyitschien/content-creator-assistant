/**
 * Query Processor Utility
 * 
 * Extracts key concepts from search queries and generates variations
 * to improve audio search results, especially for long natural language queries.
 */

// Common stop words that don't help with audio search
const STOP_WORDS = new Set([
  'the', 'a', 'an', 'in', 'on', 'at', 'of', 'for', 'with', 'and', 'or', 'but',
  'to', 'from', 'by', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
  'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those'
]);

// Action verbs that typically don't help identify sound sources
const ACTION_VERBS = new Set([
  'fighting', 'running', 'walking', 'typing', 'working', 'playing', 'singing',
  'talking', 'speaking', 'cooking', 'eating', 'drinking', 'sleeping', 'waking',
  'jumping', 'flying', 'swimming', 'dancing', 'moving', 'going', 'coming',
  'making', 'doing', 'getting', 'taking', 'giving', 'putting', 'setting'
]);

export interface QueryVariations {
  original: string;
  keyNouns: string;
  keywords: string[];
}

/**
 * Extracts key nouns and concepts from a query
 * Removes stop words and action verbs to focus on sound sources
 */
export function extractKeyConcepts(query: string): string[] {
  // Normalize: lowercase and split into words
  const words = query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0);

  // Filter out stop words and action verbs
  const keyWords = words.filter(word => {
    // Remove stop words
    if (STOP_WORDS.has(word)) return false;
    // Remove action verbs
    if (ACTION_VERBS.has(word)) return false;
    // Keep everything else (nouns, adjectives, etc.)
    return true;
  });

  return keyWords;
}

/**
 * Generates query variations for multi-strategy search
 * Returns variations ordered from most specific to least specific
 */
export function generateQueryVariations(query: string): QueryVariations {
  const trimmed = query.trim();
  const keyConcepts = extractKeyConcepts(trimmed);

  return {
    original: trimmed,
    keyNouns: keyConcepts.join(' '),
    keywords: keyConcepts
  };
}

/**
 * Gets prioritized list of query strings to try
 * Ordered from most specific (full query) to least specific (individual keywords)
 */
export function getQueryVariations(query: string): string[] {
  // Handle empty or invalid input
  if (!query || typeof query !== 'string') {
    return [];
  }

  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const variations = generateQueryVariations(trimmed);
  const queries: string[] = [];

  // 1. Original query (most specific)
  if (variations.original && variations.original.trim()) {
    queries.push(variations.original.trim());
  }

  // 2. Key nouns only (moderately specific)
  if (variations.keyNouns && variations.keyNouns.trim() && variations.keyNouns !== variations.original) {
    queries.push(variations.keyNouns.trim());
  }

  // 3. Individual keywords (least specific, but broadest coverage)
  // Only add if we have multiple keywords and they're different from keyNouns
  if (variations.keywords.length > 1) {
    variations.keywords.forEach(keyword => {
      const trimmedKeyword = keyword.trim();
      if (trimmedKeyword && !queries.includes(trimmedKeyword)) {
        queries.push(trimmedKeyword);
      }
    });
  } else if (variations.keywords.length === 1) {
    // If only one keyword, add it if different from what we already have
    const singleKeyword = variations.keywords[0].trim();
    if (singleKeyword && !queries.includes(singleKeyword)) {
      queries.push(singleKeyword);
    }
  }

  return queries;
}

