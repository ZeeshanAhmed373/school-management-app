// api/chat.js - Perfect Array Parsing for Gemini Response Structure
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY; 
    
    if (!apiKey) {
        return res.status(500).json({ error: 'API key configuration missing.' });
    }

    const { query, context } = req.body;

    try {
        const response = await fetch(`https://googleapis.com{apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: query }] }],
                systemInstruction: {
                    parts: [{ text: `You are a professional school system AI assistant. Answer user queries accurately. Base answers strictly on this application layout context: \n\n${context}` }]
                }
            })
        });

        const data = await response.json();
        
        // Corrected with [0] brackets to read Google's array structure perfectly
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
            const aiAnswer = data.candidates[0].content.parts[0].text;
            return res.status(200).json({ answer: aiAnswer });
        } else {
            return res.status(500).json({ error: 'Unexpected API response structure.', details: data });
        }
    } catch (error) {
        return res.status(500).json({ error: 'Failed to communicate with AI engine.' });
    }
}
