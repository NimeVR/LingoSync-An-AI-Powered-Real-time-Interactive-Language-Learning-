const { franc } = require('franc');

const commonTopicWords = {
  "food": ["eat", "drink", "cook", "restaurant", "meal", "pizza", "burger", "pasta", "delicious", "tasty", "essen", "trinken", "kochen", "lecker", "cooking", "favourite", "mood", "happy"],
  "travel": ["trip", "vacation", "flight", "hotel", "destination", "city", "country", "visit", "reise", "urlaub", "flug", "besuchen", "place", "world"],
  "hobby": ["sport", "music", "reading", "movie", "game", "fun", "hobby", "hobbys", "musik", "lesen", "film", "spiel", "hobbies", "interests", "watch"],
  "tech": ["technology", "phone", "computer", "internet", "daily", "life", "ai", "app", "software"],
  "weekend": ["plans", "weekend", "saturday", "sunday", "party", "relax", "friends", "go", "out"]
};

const evaluate = async (text, language, topic) => {
  const textLower = text.toLowerCase();
  
  // 1. Length Score (Max 3 points)
  // Reward longer, more complex sentences
  const words = text.split(' ').length;
  let lengthScore = 0;
  if (words > 15) lengthScore = 3;
  else if (words > 8) lengthScore = 2;
  else if (words > 3) lengthScore = 1;

  // 2. Language Score (Max 4 points)
  const detectedLangCode = franc(textLower);
  const expectedCode = language === 'en' ? 'eng' : 'deu';
  let langScore = 1; // Base point for effort
  if (detectedLangCode === expectedCode) {
    langScore = 4;
  } else if (textLower.length > 20) {
    // If it's a long sentence, give partial credit even if detect fails
    langScore = 2.5;
  }

  // 3. Topic relevance (Max 3 points)
  const topicKeywords = topic.toLowerCase().split(' ');
  let topicScore = 1; // Base point for participation

  const hasKeyword = topicKeywords.some(keyword => {
    if (keyword.length < 3) return false;
    if (textLower.includes(keyword)) return true;
    
    for (const key in commonTopicWords) {
      if (keyword.includes(key) || key.includes(keyword)) {
        return commonTopicWords[key].some(syn => textLower.includes(syn));
      }
    }
    return false;
  });

  if (hasKeyword) topicScore = 3;

  // Final Score out of 10
  const finalScore = Math.min(10, Math.round(lengthScore + langScore + topicScore));

  let feedback = "Keep practicing!";
  if (finalScore >= 8) {
    feedback = "Excellent! Detailed and perfectly on-topic.";
  } else if (finalScore >= 5) {
    feedback = "Good job! Try to add more details next time.";
  } else {
    feedback = `Try to use more ${language === 'en' ? 'English' : 'German'} words.`;
  }

  // Ensure minimum score of 1 if anything was said
  return { score: Math.max(1, finalScore), feedback };
};

module.exports = { evaluate };
