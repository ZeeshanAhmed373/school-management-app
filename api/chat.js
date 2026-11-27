// api/chat.js - Stable Content Payload Parsing for Gemini 1.5 Flash
export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY; 
    
    if (!apiKey) {
        return res.status(500).json({ error: 'API key configuration missing.' });
    }

    const { query, context } = req.body;

    // Create a clean, structured conversational prompt for Google
    const userPrompt = `
You are the official AI Assistant for this School Management App. 
Answer the user's question accurately using short, professional sentences. 
Base your response strictly on the live application dashboard text context provided below.

User Question: "${query}"

Live Application Context:
${context}
    `.trim();

    try {
        const response = await fetch(`https://googleapis.com{apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ 
                    parts: [{ text: userPrompt }] 
                }]
            })
        });

        const data = await response.json();
        
        // Safely extract the generated reply text from Google's response object structure
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
            const aiAnswer = data.candidates[0].content.parts[0].text;
            return res.status(200).json({ answer: aiAnswer });
        } else {
            return res.status(500).json({ error: 'Unexpected response layout format.', details: data });
        }
    } catch (error) {
        return res.status(500).json({ error: 'Failed to establish connection with AI engine.' });
    }
}
