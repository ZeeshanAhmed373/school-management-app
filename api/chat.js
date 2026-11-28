// api/chat.js - Secure Param Injection Format
const axios = require("axios");

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY; 
    
    if (!apiKey) {
        return res.status(500).json({ error: 'API key missing.' });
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
        // Secure, standalone Google destination endpoint address
        const googleEndpoint = 'https://googleapis.com';

        const response = await axios.post(googleEndpoint, {
            contents: [{ parts: [{ text: userPrompt }] }]
        }, {
            headers: { 'Content-Type': 'application/json' },
            // Passes the key safely as a query string parameter without breaking the URL layout
            params: {
                key: apiKey
            }
        });

        const data = response.data;
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
            const aiAnswer = data.candidates[0].content.parts[0].text;
            return res.status(200).json({ answer: aiAnswer });
        } else {
            return res.status(500).json({ error: 'Empty response.' });
        }
    } catch (error) {
        // Keeps errors internal to Vercel logs - never leaks them to the browser client side
        return res.status(500).json({ error: 'AI processing failed.' });
    }
};
