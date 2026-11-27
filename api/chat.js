// api/chat.js - Ultra-Stable Traditional CommonJS Syntax for Vercel
const { GoogleGenAI } = require("@google/genai");

module.exports = async function handler(req, res) {
    // Enable Cross-Origin Resource Sharing if needed
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY; 
    
    if (!apiKey) {
        return res.status(500).json({ error: 'API key configuration missing.' });
    }

    const { query, context } = req.body;

    // Safely initialize the official Google AI Engine via traditional instance creation
    const ai = new GoogleGenAI({ apiKey: apiKey });

    const systemInstruction = `
You are the official AI Assistant for this School Management App. 
Answer the user's question accurately using short, professional sentences. 
Base your response strictly on the live application dashboard text context provided below.
    `.trim();

    try {
        const response = await ai.models.generateContent({
            model: "gemini-1.5-flash",
            contents: `User Question: "${query}" \n\nLive Application Context:\n${context}`,
            config: { systemInstruction }
        });

        if (response && response.text) {
            return res.status(200).json({ answer: response.text });
        } else {
            return res.status(500).json({ error: 'Empty text returned from AI engine.' });
        }
    } catch (error) {
        return res.status(500).json({ error: 'Google AI Engine connection error.', details: error.message });
    }
};
