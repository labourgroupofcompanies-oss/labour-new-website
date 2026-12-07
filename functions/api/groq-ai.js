// Cloudflare Pages Function: /api/groq-ai
// Keeps GROQ_API_KEY hidden as a server-side Secret in Cloudflare Pages!

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function onRequestPost({ request, env }) {
  const apiKey = env?.GROQ_API_KEY || env?.VITE_GROQ_API_KEY;
  const defaultModel = env?.GROQ_MODEL || env?.VITE_GROQ_MODEL || 'openai/gpt-oss-20b';

  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'GROQ_API_KEY not configured on server' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  }

  try {
    const payload = await request.json();
    const body = {
      model: payload?.model || defaultModel,
      temperature: typeof payload?.temperature === 'number' ? payload.temperature : 0.75,
      messages: Array.isArray(payload?.messages) ? payload.messages : [],
    };
    if (payload?.response_format) {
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
    return new Response(text, {
      status: res.status,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err?.message || 'Groq proxy error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
    });
  }
}
