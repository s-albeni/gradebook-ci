'use strict';

// Smoke-тест развёрнутого сервиса: node scripts/smoke.js http://host:port
const base = process.argv[2] || 'http://localhost:3000';

async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  console.log(`${method} ${path} -> ${res.status} ${JSON.stringify(data)}`);
  return { status: res.status, data };
}

async function waitUp(tries = 15) {
  for (let i = 1; i <= tries; i += 1) {
    try {
      return await call('GET', '/healthz');
    } catch {
      console.log(`attempt ${i}: service is not ready yet`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error('service did not start');
}

(async () => {
  const health = await waitUp();
  const created = await call('POST', '/api/grades', { student: 'Smoke', subject: 'CI/CD', score: 100 });
  const avg = await call('GET', '/api/students/Smoke/average');
  const ok = health.status === 200 && created.status === 201 && avg.data.average === 100;
  console.log(ok ? 'SMOKE OK' : 'SMOKE FAILED');
  process.exit(ok ? 0 : 1);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
