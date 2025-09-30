// Simple client-side AI helper using OpenAI-compatible Chat Completions API
// Store your API key locally (never commit it): localStorage.AI_API_KEY
// Optional: localStorage.AI_MODEL (default: gpt-4o-mini), localStorage.AI_BASE (default: https://api.openai.com)

window.AI = (function() {
  function getKey() { try { return localStorage.getItem('AI_API_KEY') || ''; } catch(_) { return ''; } }
  function setKey(k) { try { localStorage.setItem('AI_API_KEY', k || ''); } catch(_) {} }
  function hasKey() { return !!getKey(); }
  function getModel() { try { return localStorage.getItem('AI_MODEL') || 'gpt-4o-mini'; } catch(_) { return 'gpt-4o-mini'; } }
  function setModel(m) { try { localStorage.setItem('AI_MODEL', m || 'gpt-4o-mini'); } catch(_) {} }
  function getBase() { try { return localStorage.getItem('AI_BASE') || 'https://api.openai.com'; } catch(_) { return 'https://api.openai.com'; } }
  function setBase(b) { try { localStorage.setItem('AI_BASE', b || 'https://api.openai.com'); } catch(_) {} }

  async function chat(messages) {
    const key = getKey();
    if (!key) throw new Error('Missing API key');
    const model = getModel();
    const base = getBase().replace(/\/$/, '');
    const url = `${base}/v1/chat/completions`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`
      },
      body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 250 })
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI error ${res.status}: ${text}`);
    }
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error('Empty AI response');
    return content;
  }

  return { getKey, setKey, hasKey, getModel, setModel, getBase, setBase, chat };
})();


