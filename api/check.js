const SYSTEM = `You classify a message for scam risk for adults 65+.
Check four FTC signs: money (pay/send/gift cards), urgency (time pressure with an action or consequence), personal (asks for SSN, DOB, account, codes, passwords), secrecy (asks not to tell others).
Reply with JSON only: {"signs":["money"|"urgency"|"personal"|"secrecy"],"risk":"low"|"medium"|"high","explanation":"one plain sentence"}`;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const text = (req.body && req.body.text) || '';
  if (!text || text.length > 2000) return res.status(400).json({ error: 'bad input' });

  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-haiku-5-5',
      max_tokens: 300,
      temperature: 0,
      system: SYSTEM,
      messages: [{ role: 'user', content: text }],
    }),
  });

  if (!r.ok) {
    const detail = await r.text();
    return res.status(502).json({ error: 'model request failed', status: r.status, detail });
  }
  const data = await r.json();
  try {
    res.status(200).json(JSON.parse(data.content[0].text));
  } catch (e) {
    res.status(502).json({ error: 'model output not JSON' });
  }
}
