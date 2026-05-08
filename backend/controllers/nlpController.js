const { translate } = require('../nlp/modelLoader');
const { evaluate } = require('../nlp/evaluate');

exports.translateText = async (req, res) => {
  try {
    const { text, sourceLang, targetLang } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });

    // Request specifically asked for model.pt file translation ONLY
    try {
      const translation = await translate(text, sourceLang, targetLang);
      return res.json({ translation });
    } catch (pythonError) {
      console.error('Python translation failed:', pythonError.message);
      return res.status(500).json({ 
        error: `Model Translation Failed: ${pythonError.message}. Ensure model.pt is in backend/nlp/ and torch is installed.` 
      });
    }
  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.evaluateText = async (req, res) => {
  try {
    const { text, language, topic } = req.body;
    if (!text || !language || !topic) {
      return res.status(400).json({ error: 'Text, language, and topic are required' });
    }

    const result = await evaluate(text, language, topic);
    res.json(result);
  } catch (error) {
    console.error('Evaluation error:', error);
    res.status(500).json({ error: 'Evaluation failed' });
  }
};
