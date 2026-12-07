// Netlify Serverless Function: /api/groq-ai (via netlify.toml redirect or /.netlify/functions/groq-ai)
// Keeps GROQ_API_KEY secret on the server in production!

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const apiKey = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;
  const defaultModel = process.env.GROQ_MODEL || process.env.VITE_GROQ_MODEL || 'openai/gpt-oss-20b';

  if (!apiKey) {
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'GROQ_API_KEY not configured on server' }),
    };
  }

  try {
    const payload = JSON.parse(event.body || '{}');
    const body = {
      model: payload.model || defaultModel,
      temperature: typeof payload.temperature === 'number' ? payload.temperature : 0.75,
      messages: Array.isArray(payload.messages) ? payload.messages : [],
    };
    if (payload.response_format) {
      body.response_format = payload.response_format;
    }

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    const text = await res.text();
    return {
      statusCode: res.status,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: text,
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: err.message || 'Groq proxy error' }),
    };
  }
}
