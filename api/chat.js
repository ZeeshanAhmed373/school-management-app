export default async function handler(req, res) {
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
        // Updated URL format to perfectly match modern Gemini v1 Keys
        const response = await fetch(`https://googleapis.com`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey // Passes the key securely through headers instead of public URL strings
            },
            body: JSON.stringify({
                contents: [{ 
                    parts: [{ text: userPrompt }] 
                }]
            })
        });

        const data = await response.json();
        
        // Safely extract text from the response payload object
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
