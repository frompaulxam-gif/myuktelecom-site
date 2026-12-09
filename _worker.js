const consent = 'By signing up, you agree to receive discount emails from UK Telecom.';

function reply(status, saved = false) {
  return Response.json({ saved }, { status, headers: { 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/discount-signup') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply(405);
    if (request.headers.get('Origin') !== url.origin) return reply(403);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(415);
    if (Number(request.headers.get('Content-Length')) > 4096) return reply(413);

    let data;
    try {
      const body = await request.text();
      if (body.length > 4096) return reply(413);
      data = JSON.parse(body);
    } catch {
      return reply(400);
    }
    const name = typeof data?.name === 'string' ? data.name.trim() : '';
    const email = typeof data?.email === 'string' ? data.email.trim().toLowerCase() : '';
    const phone = typeof data?.phone === 'string' ? data.phone.trim() : '';
    if (!name || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400);
    if (phone && (!/^[+\d() .-]{7,25}$/.test(phone) || phone.replace(/\D/g, '').length < 7)) return reply(400);
    try {
      await env.SIGNUPS.prepare(
        'INSERT INTO discount_signups (email, name, phone, consent_text) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING'
      ).bind(email, name, phone || null, consent).run();
      return reply(200, true);
    } catch {
      return reply(503);
    }
  }
};
