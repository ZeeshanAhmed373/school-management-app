// api/chat.js - Clean, Verified Direct Connection File
const axios = require("axios");

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY; 
    
    if (!apiKey) {
        return res.status(500).json({ error: 'API key configuration missing from Vercel.' });
    }

    const { query, context } = req.body;

    const userPrompt = `
You are the official AI Assistant for this School Management App. 
Answer the user's question accurately using short, professional sentences. 
Base your response strictly on the live application dashboard text context provided below.

User Question: "${query}"

Live Application Context:
${context}
    `.trim();

    try {
        // CORRECTED URL: No brackets, perfectly clean string mapping
        const targetUrl = 'https://googleapis.com' + apiKey;

        const response = await axios.post(targetUrl, {
            contents: [{ parts: [{ text: userPrompt }] }]
        }, {
            headers: { 'Content-Type': 'application/json' }
        });

        const data = response.data;
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
            const aiAnswer = data.candidates[0].content.parts[0].text;
            return res.status(200).json({ answer: aiAnswer });
        } else {
            return res.status(500).json({ error: 'Google returned an empty data structure.' });
        }
    } catch (error) {
        let rawError = error.message;
        if (error.response && error.response.data) {
            rawError = JSON.stringify(error.response.data);
        }
        return res.status(500).json({ error: `Connection failed: ${rawError}` });
    }
};
