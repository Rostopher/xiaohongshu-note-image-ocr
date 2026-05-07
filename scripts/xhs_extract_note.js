// Usage: node xhs_extract_note.js 'https://xhslink.com/...'
// Fetches a Xiaohongshu share link, follows redirects, parses __INITIAL_STATE__,
// and prints JSON with title/desc/author/images.

const https = require('https');
const http = require('http');
const { URL } = require('url');

const ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

function fetch(url, redirects = 5) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const mod = u.protocol === 'http:' ? http : https;
    const req = mod.get(url, { headers: { 'User-Agent': ua, 'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
        const next = new URL(res.headers.location, url).toString();
        res.resume();
        return resolve(fetch(next, redirects - 1));
      }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ url, finalUrl: res.responseUrl || url, html: data, status: res.statusCode }));
    });
    req.on('error', reject);
  });
}

function extractObj(s, marker='__INITIAL_STATE__=') {
  const idx = s.indexOf(marker);
  if (idx === -1) throw new Error('marker not found');
  let i = s.indexOf('{', idx);
  let depth = 0, inStr = false, esc = false;
  for (let j = i; j < s.length; j++) {
    const ch = s[j];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
    } else {
      if (ch === '"') inStr = true;
      else if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) return s.slice(i, j + 1);
      }
    }
  }
  throw new Error('unclosed object');
}

async function main() {
  const input = process.argv[2];
  if (!input) throw new Error('usage: node xhs_extract_note.js <share_url>');
  const { finalUrl, html, status } = await fetch(input);
  let js = extractObj(html).replace(/:undefined/g, ':null').replace(/,undefined([,}\]])/g, ',null$1');
  const obj = JSON.parse(js);
  const note = obj?.noteData?.data?.noteData;
  if (!note) throw new Error('noteData missing');
  const out = {
    status,
    finalUrl,
    title: note.title || '',
    desc: note.desc || '',
    author: note.user?.nickName || '',
    images: (note.imageList || []).map(x => (x.url || '').replace('http://', 'https://')),
  };
  console.log(JSON.stringify(out, null, 2));
}

main().catch(err => {
  console.error(err.stack || String(err));
  process.exit(1);
});
