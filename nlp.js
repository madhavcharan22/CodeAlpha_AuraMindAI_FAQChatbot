/**
 * Custom NLP Engine for Client-Side FAQ Matching
 * Implements: Tokenization, Normalization, Stopwords Filtering, Stemming, TF-IDF, and Cosine Similarity
 */

// Comprehensive English stopwords list
const STOPWORDS = new Set([
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "arent",
    "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by",
    "can", "cant", "cannot", "could", "couldnt", "did", "didnt", "do", "does", "doesnt", "doing", "dont",
    "down", "during", "each", "few", "for", "from", "further", "had", "hadnt", "has", "hasnt", "have",
    "havent", "having", "he", "hed", "hell", "hes", "her", "here", "heres", "hers", "herself", "him",
    "himself", "his", "how", "hows", "i", "id", "ill", "im", "ive", "if", "in", "into", "is", "isnt",
    "it", "its", "itself", "lets", "me", "more", "most", "mustnt", "my", "myself", "no", "nor", "not",
    "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over",
    "own", "same", "shant", "she", "shed", "shell", "shes", "should", "shouldnt", "so", "some", "such",
    "than", "that", "thats", "the", "their", "theirs", "them", "themselves", "then", "there", "theres",
    "these", "they", "theyd", "theyll", "theyre", "theyve", "this", "those", "through", "to", "too",
    "under", "until", "up", "very", "was", "wasnt", "we", "wed", "well", "were", "weve", "werent",
    "what", "whats", "when", "whens", "where", "wheres", "which", "while", "who", "whos", "whom",
    "why", "whys", "with", "wont", "would", "wouldnt", "you", "youd", "youll", "youre", "youve",
    "your", "yours", "yourself", "yourselves"
]);

// Contraction mapping to expand queries before tokenization
const CONTRACTIONS = {
    "don't": "do not",
    "can't": "cannot",
    "won't": "will not",
    "isn't": "is not",
    "aren't": "are not",
    "wasn't": "was not",
    "weren't": "were not",
    "haven't": "have not",
    "hasn't": "has not",
    "hadn't": "had not",
    "doesn't": "does not",
    "didn't": "did not",
    "shouldn't": "should not",
    "wouldn't": "would not",
    "couldn't": "could not",
    "i'm": "i am",
    "you're": "you are",
    "he's": "he is",
    "she's": "she is",
    "it's": "it is",
    "we're": "we are",
    "they're": "they are",
    "who's": "who is",
    "what's": "what is",
    "where's": "where is",
    "how's": "how is",
    "i'll": "i will",
    "you'll": "you will",
    "he'll": "he will",
    "she'll": "she will",
    "we'll": "we will",
    "they'll": "they will",
    "i'd": "i would",
    "you'd": "you would",
    "he'd": "he would",
    "she'd": "she would",
    "we'd": "we would",
    "they'd": "they would",
    "i've": "i have",
    "you've": "you have",
    "we've": "we have",
    "they've": "they have"
};

/**
 * Standard English Porter-like stemmer to reduce words to roots
 */
function stem(word) {
    word = word.toLowerCase().trim();
    if (word.length < 3) return word;

    // Plural forms
    if (word.endsWith("sses")) {
        word = word.slice(0, -2);
    } else if (word.endsWith("ies")) {
        word = word.slice(0, -3) + "i";
    } else if (word.endsWith("ss")) {
        // do nothing
    } else if (word.endsWith("s") && !word.endsWith("us") && !word.endsWith("is") && !word.endsWith("as")) {
        word = word.slice(0, -1);
    }

    // Common suffixes
    if (word.endsWith("eed")) {
        if (word.length > 4) word = word.slice(0, -1); // e.g. agreed -> agree
    } else if (word.endsWith("ing")) {
        word = word.slice(0, -3);
        if (word.endsWith("at") || word.endsWith("bl") || word.endsWith("iz")) {
            word += "e"; // e.g. creating -> create, troubling -> trouble
        } else if (word.endsWith("double") || (word.length > 2 && word[word.length-1] === word[word.length-2] && !"aeiouylsz".includes(word[word.length-1]))) {
            word = word.slice(0, -1); // e.g. running -> run, cutting -> cut
        }
    } else if (word.endsWith("ed")) {
        word = word.slice(0, -2);
        if (word.endsWith("at") || word.endsWith("bl") || word.endsWith("iz")) {
            word += "e"; // e.g. created -> create
        } else if (word.length > 2 && word[word.length-1] === word[word.length-2] && !"aeiouylsz".includes(word[word.length-1])) {
            word = word.slice(0, -1); // e.g. hopped -> hop
        }
    }

    // Y replacement
    if (word.endsWith("y") && word.length > 3 && !"aeiou".includes(word[word.length - 2])) {
        word = word.slice(0, -1) + "i"; // e.g. happily -> happili -> happy -> happi
    }

    // Derivational Suffixes
    if (word.endsWith("ational")) {
        word = word.slice(0, -7) + "ate"; // relational -> relate
    } else if (word.endsWith("tional")) {
        word = word.slice(0, -6) + "tion"; // conditional -> condition
    } else if (word.endsWith("izer")) {
        word = word.slice(0, -1); // digitizer -> digitize
    } else if (word.endsWith("alli") || word.endsWith("ally")) {
        word = word.slice(0, -4); // radically -> radic
    } else if (word.endsWith("entli")) {
        word = word.slice(0, -1); // differentli -> different
    } else if (word.endsWith("eli")) {
        word = word.slice(0, -1); // vileli -> vile
    } else if (word.endsWith("ousli") || word.endsWith("ously")) {
        word = word.slice(0, -4); // continuously -> continu
    }

    // Core endings
    if (word.endsWith("al")) {
        word = word.slice(0, -2);
    } else if (word.endsWith("ance")) {
        word = word.slice(0, -4);
    } else if (word.endsWith("ence")) {
        word = word.slice(0, -4);
    } else if (word.endsWith("er")) {
        word = word.slice(0, -2);
    } else if (word.endsWith("ic")) {
        word = word.slice(0, -2);
    } else if (word.endsWith("able")) {
        word = word.slice(0, -4);
    } else if (word.endsWith("ible")) {
        word = word.slice(0, -4);
    } else if (word.endsWith("ant")) {
        word = word.slice(0, -3);
    } else if (word.endsWith("ement")) {
        word = word.slice(0, -5);
    } else if (word.endsWith("ment")) {
        word = word.slice(0, -4);
    } else if (word.endsWith("ent")) {
        word = word.slice(0, -3);
    } else if (word.endsWith("tion")) {
        word = word.slice(0, -4) + "t"; // completion -> complet
    } else if (word.endsWith("sion")) {
        word = word.slice(0, -4) + "s";
    } else if (word.endsWith("ou")) {
        word = word.slice(0, -2);
    } else if (word.endsWith("ism")) {
        word = word.slice(0, -3);
    } else if (word.endsWith("ate")) {
        word = word.slice(0, -3);
    } else if (word.endsWith("iti")) {
        word = word.slice(0, -3);
    } else if (word.endsWith("ive")) {
        word = word.slice(0, -3);
    } else if (word.endsWith("ize")) {
        word = word.slice(0, -3);
    }

    // Clean up trailing 'e' if word is long
    if (word.endsWith("e") && word.length > 4) {
        word = word.slice(0, -1);
    }

    return word;
}

/**
 * Preprocesses a block of text into structured tokens for similarity matching
 * @param {string} text - Raw input text
 * @returns {object} Preprocessing debug information and final stemmed tokens
 */
function preprocess(text) {
    if (!text) {
        return {
            original: "",
            tokens: [],
            cleanTokens: [],
            filteredTokens: [],
            stemmedTokens: [],
            stemMap: {}
        };
    }

    // 1. Convert to lowercase & expand contractions
    let cleanedText = text.toLowerCase();
    
    // Replace contractions
    Object.keys(CONTRACTIONS).forEach(contraction => {
        cleanedText = cleanedText.replace(new RegExp(contraction, "g"), CONTRACTIONS[contraction]);
    });

    // 2. Tokenize by splitting on space, keeping alphanumeric
    const rawTokens = cleanedText.split(/\s+/);

    // 3. Clean tokens (remove punctuation, filter empty)
    const cleanTokens = rawTokens
        .map(t => t.replace(/[^a-z0-9]/g, ""))
        .filter(t => t.length > 0);

    // 4. Remove stopwords
    const filteredTokens = cleanTokens.filter(t => !STOPWORDS.has(t));

    // 5. Apply Stemming
    const stemMap = {};
    const stemmedTokens = filteredTokens.map(token => {
        const stemmed = stem(token);
        stemMap[token] = stemmed;
        return stemmed;
    });

    return {
        original: text,
        tokens: rawTokens,
        cleanTokens: cleanTokens,
        filteredTokens: filteredTokens,
        stemmedTokens: stemmedTokens,
        stemMap: stemMap
    };
}

/**
 * Calculates Inverse Document Frequency (IDF) for all terms in a document collection
 * @param {Array<object>} preprocessedDocs - Array of preprocessed document objects
 * @returns {object} Term-to-IDF weight map
 */
function calculateIDF(preprocessedDocs) {
    const termDocCounts = {};
    const N = preprocessedDocs.length;

    // Count how many documents contain each stemmed term
    preprocessedDocs.forEach(doc => {
        const uniqueTerms = new Set(doc.stemmedTokens);
        uniqueTerms.forEach(term => {
            termDocCounts[term] = (termDocCounts[term] || 0) + 1;
        });
    });

    // Calculate IDF for each term: log(1 + N / DF)
    const idf = {};
    Object.keys(termDocCounts).forEach(term => {
        const df = termDocCounts[term];
        idf[term] = Math.log(1 + (N / df));
    });

    return idf;
}

/**
 * Converts a preprocessed document or query into a TF-IDF weight vector
 * @param {object} preprocessedDoc - Preprocessed tokens
 * @param {object} idfMap - Precalculated IDF weight mapping
 * @returns {object} Vector details: weight map and magnitude
 */
function vectorize(preprocessedDoc, idfMap) {
    const tf = {};
    const stemmedTokens = preprocessedDoc.stemmedTokens;
    
    // Count Term Frequencies (TF)
    stemmedTokens.forEach(term => {
        tf[term] = (tf[term] || 0) + 1;
    });

    // Compute TF-IDF weights: TF * IDF (fallback IDF to 1.0 for out-of-vocabulary query terms)
    const weights = {};
    let squaredSum = 0;

    Object.keys(tf).forEach(term => {
        const idf = idfMap[term] !== undefined ? idfMap[term] : 1.0;
        const weight = tf[term] * idf;
        weights[term] = weight;
        squaredSum += weight * weight;
    });

    const magnitude = Math.sqrt(squaredSum);

    return {
        weights,
        magnitude
    };
}

/**
 * Calculates Cosine Similarity between two term-weight vectors
 */
function cosineSimilarity(vecA, magA, vecB, magB) {
    if (magA === 0 || magB === 0) return 0;

    let dotProduct = 0;
    
    // Iterate over terms in vector A (usually query vector, which is shorter)
    Object.keys(vecA).forEach(term => {
        if (vecB[term] !== undefined) {
            dotProduct += vecA[term] * vecB[term];
        }
    });

    return dotProduct / (magA * magB);
}

/**
 * Matches a user query against a list of FAQ questions and ranks results
 * @param {string} queryText - User's typed message
 * @param {Array<object>} faqs - List of FAQs { question, answer }
 * @param {number} threshold - Minimum cosine similarity threshold
 * @returns {object} Match result and detailed debug calculation details
 */
function findBestMatch(queryText, faqs, threshold = 0.15) {
    // 1. Preprocess user query
    const queryPrep = preprocess(queryText);
    
    if (queryPrep.stemmedTokens.length === 0) {
        return {
            bestMatch: null,
            highestScore: 0,
            allScores: faqs.map(f => ({ question: f.question, answer: f.answer, score: 0 })),
            queryData: queryPrep,
            matchedTerms: []
        };
    }

    // 2. Preprocess all FAQs
    const faqPreps = faqs.map(f => ({
        ...f,
        prep: preprocess(f.question)
    }));

    // 3. Calculate IDF across the collection
    const idfMap = calculateIDF(faqPreps.map(f => f.prep));

    // 4. Vectorize query
    const queryVec = vectorize(queryPrep, idfMap);

    // 5. Vectorize FAQs and calculate similarity
    const scores = faqPreps.map(faq => {
        const faqVec = vectorize(faq.prep, idfMap);
        const score = cosineSimilarity(queryVec.weights, queryVec.magnitude, faqVec.weights, faqVec.magnitude);
        
        // Find overlapping terms for debugging visualization
        const matchedTerms = [];
        Object.keys(queryVec.weights).forEach(term => {
            if (faqVec.weights[term] !== undefined) {
                matchedTerms.push(term);
            }
        });

        return {
            question: faq.question,
            answer: faq.answer,
            score: score,
            matchedTerms: matchedTerms,
            weights: faqVec.weights
        };
    });

    // Sort descending by score
    scores.sort((a, b) => b.score - a.score);

    const highestScore = scores[0].score;
    const bestMatch = highestScore >= threshold ? scores[0] : null;

    return {
        bestMatch: bestMatch,
        highestScore: highestScore,
        allScores: scores.map(s => ({
            question: s.question,
            answer: s.answer,
            score: Number(s.score.toFixed(4)),
            matchedTerms: s.matchedTerms
        })),
        queryData: {
            ...queryPrep,
            weights: queryVec.weights,
            magnitude: queryVec.magnitude
        },
        idfValues: idfMap
    };
}

// Export for browser scripts
if (typeof window !== "undefined") {
    window.nlp = {
        stem,
        preprocess,
        calculateIDF,
        vectorize,
        cosineSimilarity,
        findBestMatch
    };
}
