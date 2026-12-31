// Penerus ke API Vercel. Token milik pemanggil, tidak disimpan di server.
const ALLOW = [
  ['GET', /^\/v9\/projects\/[\w.-]+$/],
  ['DELETE', /^\/v9\/projects\/[\w.-]+$/],
  ['GET', /^\/v10\/projects\?repoUrl=[\w%.~-]+$/],
  ['POST', /^\/v11\/projects$/],
  ['POST', /^\/v9\/projects\/[\w.-]+\/link$/],
  ['POST', /^\/v13\/deployments\?skipAutoDetectionConfirmation=1$/],
  ['GET', /^\/v13\/deployments\/\w+$/],
  ['GET', /^\/v6\/deployments\?limit=20&projectId=\w+$/]
];
const fail = (res, code, message) => res.status(code).json({ error: { message } });

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = req.headers.authorization || '';
  const { path, method = 'GET', body } = req.body || {};
  if (req.method !== 'POST') return fail(res, 405, 'Gunakan POST.');
  if (!/^Bearer \S+$/.test(auth)) return fail(res, 401, 'Token Vercel belum diisi.');
  if (typeof path !== 'string' || path.includes('..') || !ALLOW.some(([m, re]) => m === method && re.test(path)))
    return fail(res, 400, 'Permintaan tidak diizinkan.');
  try {
    const r = await fetch('https://api.vercel.com' + path, {
      method,
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    res.status(r.status === 204 ? 200 : r.status).json(await r.json().catch(() => ({})));
  } catch {
    fail(res, 502, 'Server gagal menghubungi Vercel.');
  }
};
