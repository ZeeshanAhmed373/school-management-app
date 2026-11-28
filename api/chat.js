// api/chat.js - Uncensored Error Diagnostic Routing
const axios = require("axios");

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY; 
    
    if (!apiKey) {
        return res.status(500).json({ error: 'API key is completely missing from your Vercel Environment Variables.' });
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
        const response = await axios.post(`https://googleapis.com{apiKey}`, {
            contents: [{ parts: [{ text: userPrompt }] }]
        }, {
            headers: { 'Content-Type': 'application/json' }
        });

        const data = response.data;
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
            const aiAnswer = data.candidates[0].content.parts[0].text;
            return res.status(200).json({ answer: aiAnswer });
        } else {
            return res.status(500).json({ error: 'Google returned an empty or unexpected data structure.' });
        }
    } catch (error) {
        // CRUCIAL: Extracts the raw, exact reason from Google and sends it directly as the primary error text
        let exactGoogleError = error.message;
        if (error.response && error.response.data) {
            exactGoogleError = JSON.stringify(error.response.data);
        }
        return res.status(500).json({ error: `Google AI Refusal: ${exactGoogleError}` });
    }
};
