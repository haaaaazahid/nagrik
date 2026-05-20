/**
 * AI Classification Service (Stub)
 * In production, this would call OpenAI, HuggingFace, or a custom model.
 */

// Fallback rule-based dictionary
const keywords = {
  Road: ['pothole', 'crack', 'road', 'asphalt', 'street', 'pavement'],
  Sanitation: ['trash', 'garbage', 'waste', 'litter', 'bin', 'dump', 'smell'],
  Water: ['leak', 'pipe', 'flood', 'water', 'drain', 'sewage'],
  Electricity: ['wire', 'pole', 'electricity', 'power', 'light', 'spark', 'blackout'],
  Safety: ['harassment', 'unsafe', 'police', 'crime', 'assault', 'bribe', 'corruption']
};

/**
 * Classifies an issue based on description text and/or media.
 * @param {string} text - User description of the issue.
 * @returns {Promise<{category: string, confidence: number, departmentId: number}>}
 */
const classifyIssue = async (text) => {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const lowerText = text.toLowerCase();
  
  // Simple keyword matching logic
  for (const [category, words] of Object.entries(keywords)) {
    for (const word of words) {
      if (lowerText.includes(word)) {
        return {
          category: category,
          confidence: 0.85, // Mock confidence score
        };
      }
    }
  }

  // Default fallback if no keywords match
  return {
    category: 'Other',
    confidence: 0.50
  };
};

module.exports = {
  classifyIssue
};
