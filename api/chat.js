// api/chat.js - Powered by Axios for Bulletproof Serverless Connections
const axios = require("axios");

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY; 
    
    if (!apiKey) {
        return res.status(500).json({ error: 'API key configuration missing.' });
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
        // Direct, robust POST request using Axios to the v1beta endpoint
        const response = await axios.post(`https://googleapis.com{apiKey}`, {
            contents: [{ parts: [{ text: userPrompt }] }]
        }, {
            headers: { 'Content-Type': 'application/json' }
        });

        const data = response.data;
        
        // Safely parse through Google's nested data structure layout parameters
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
            const aiAnswer = data.candidates[0].content.parts[0].text;
            return res.status(200).json({ answer: aiAnswer });
        } else {
            return res.status(500).json({ error: 'Unexpected API response structure.', details: data });
        }
    } catch (error) {
        // Catch and output structural or network issues transparently
        const errorMessage = error.response && error.response.data ? JSON.stringify(error.response.data) : error.message;
        return res.status(500).json({ error: 'Google AI Engine connection error.', details: errorMessage });
    }
};
