// api/chat.js - Vercel serverless function (Node 18+, no dependencies)
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY is not set in Vercel.' });

  const { query, context = '' } = req.body || {};
  if (!query) return res.status(400).json({ error: 'Empty question.' });

  try {
    const r = await fetch(URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: 'You are the AI assistant of a School Management App. Answer in short, professional sentences, strictly using the live dashboard context provided. If the answer is not in the context, say so.'
          }]
        },
        contents: [{
          role: 'user',
          parts: [{ text: `Question: ${String(query).slice(0, 1000)}\n\nLive Dashboard Context:\n${String(context).slice(0, 12000)}` }]
        }]
      })
    });

    const data = await r.json();
    if (!r.ok) {
      console.error('Gemini error:', r.status, JSON.stringify(data));
      return res.status(502).json({ error: `Gemini ${r.status}: ${data?.error?.message || 'request failed'}` });
    }

    const answer = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('');
    return answer
      ? res.status(200).json({ answer })
      : res.status(502).json({ error: 'Gemini returned no text (possibly blocked).' });
  } catch (err) {
    console.error('Chat function crash:', err);
    return res.status(500).json({ error: 'Server error contacting Gemini.' });
  }
};