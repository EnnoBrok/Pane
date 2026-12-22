const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { probe, unread } = require('../src/main/probe');

test('unread splits a leading count off the title', () => {
  assert.deepStrictEqual(unread('(3) Inbox'), { count: 3, title: 'Inbox' });
  assert.deepStrictEqual(unread('[99+] Chat'), { count: 99, title: 'Chat' });
  assert.deepStrictEqual(unread('Inbox (3)'), { count: 0, title: 'Inbox (3)' });
  assert.deepStrictEqual(unread(''), { count: 0, title: '' });
});

test('a probed title carries no unread count, unless it is nothing else', async () => {
  let title = '';
  const server = http.createServer((_q, r) => { r.setHeader('content-type', 'text/html'); r.end(`<title>${title}</title>`); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try {
    title = '(3) Inbox';
    assert.strictEqual((await probe('127.0.0.1', server.address().port)).title, 'Inbox');
    title = '(3)';
    assert.strictEqual((await probe('127.0.0.1', server.address().port)).title, '(3)');
  } finally { server.close(); }
});
