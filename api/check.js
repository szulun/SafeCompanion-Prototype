// api/check.js
// Live scam-risk check for SafeCompanion. Runs on Vercel as a serverless function.
// The API key is read from the ANTHROPIC_API_KEY environment variable and is never sent to the browser.

const SYSTEM = `You are a scam-awareness classifier. Your job is to help adults 65 and older understand whether a message shows common scam signs. This is an educational safety task. Classify the message; do not write a reply to it.

Check exactly four signs, using these definitions:
- "money": the message asks the reader to pay, send, transfer, wire, buy gift cards, or pay a fee, tax, bond, or bail.
- "urgency": the message uses time pressure together with a required action or a consequence (for example "today or your account will be closed", "within 24 hours", "immediately", "or you will be arrested"). A plain time reference with no action or consequence does not count (for example "your prescription is ready today").
- "personal": the message asks the reader to provide, read out, confirm, or reply with personal identifiers or codes: Social Security number, date of birth or birth year, account or card numbers, passwords, PINs, verification or security codes, addresses, email, or phone numbers. Mentioning these without asking for them does not count.
- "secrecy": the message asks the reader not to tell family, friends, the bank, or others, or to keep the matter private.

Risk levels:
- "low": no signs, or only ordinary notices.
- "medium": one sign, with nothing else suspicious.
- "high": two or more signs, or one sign with clear pressure.

Respond with ONLY a single JSON object, with no text before or after it and no code fences, in exactly this form:
{"signs":["money","urgency","personal","secrecy"],"risk":"low|medium|high","explanation":"one plain sentence for an older adult"}
Use an empty array for signs when none apply.`;

const SIGN_SET = ['money', 'urgency', 'personal', 'secrecy'];
const RISK_SET = ['low', 'medium', 'high'];

function extractJson(raw) {
  // Remove code fences if the model added them.
  const cleaned = raw.replace(/```(?:json)?/gi, '').trim();
  // Take the first {...} block, ignoring any text around it.
  const match = cleaned.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : cleaned);
}

function normalize(parsed) {
  let signs = parsed.signs;
  if (typeof signs === 'string') signs = [signs];
  if (!Array.isArray(signs)) signs = [];
  signs = [...new Set(
    signs.map(s => String(s).toLowerCase().trim()).filter(s => SIGN_SET.includes(s))
  )];

  const risk = RISK_SET.includes(String(parsed.risk || '').toLowerCase())
    ? String(parsed.risk).toLowerCase()
    : (signs.length >= 2 ? 'high' : signs.length === 1 ? 'medium' : 'low');

  const explanation = String(parsed.explanation || '').slice(0, 300);
  return { signs, risk, explanation };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const text = req.body && typeof req.body.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ error: 'empty input' });
  if (text.length > 2000) return res.status(400).json({ error: 'input too long (max 2000 characters)' });

  let r;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-5-5',
        max_tokens: 300,
        system: SYSTEM,
        messages: [{ role: 'user', content: `Message to classify:\n"""\n${text}\n"""` }],
      }),
    });
  } catch (e) {
    return res.status(502).json({ error: 'network error calling model' });
  }

  if (!r.ok) {
    const detail = await r.text();
    return res.status(502).json({ error: 'model request failed', status: r.status, detail: detail.slice(0, 500) });
  }

  const data = await r.json();
  const raw = (data.content || []).map(b => b.text || '').join('').trim();

  try {
    const parsed = extractJson(raw);
    return res.status(200).json(normalize(parsed));
  } catch (e) {
    return res.status(502).json({ error: 'model output not JSON', raw: raw.slice(0, 300) });
  }
}
