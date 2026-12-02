// 놀이기구(수업 앱) 목록 만들기 — science · history 저장소의 app-*.html 을 체험관 안으로 복사하고 public/rides.json 을 만든다.
// 실행: node tools/build-rides.mjs [science 저장소 경로] [history 저장소 경로]   (기본 ../science ../history)
// 앱이 늘거나 고쳐지면 다시 돌리고 커밋한다. 앱이 쓰는 css · js · 그림(상대 경로)도 같은 자리 구조로 함께 복사한다.
// 앱은 같은 주소(체험관) 안의 창으로 열리므로 학생 입장 코드 · 교사 로그인 없이 바로 체험된다. 정답 · 슬라이드는 복사하지 않는다(app-*.html 만).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'public', 'apps'), SITES = [
  { id: 'sci', dir: path.resolve(process.argv[2] || path.join(ROOT, '..', 'science')), name: '과학', url: 'https://science.sts0614.workers.dev' },
  { id: 'his', dir: path.resolve(process.argv[3] || path.join(ROOT, '..', 'history')), name: '역사', url: 'https://history.sts0614.workers.dev' },
];
const SKIP = new Set(['node_modules', '.git', 'tests', 'tools', '.wrangler']);

function catalog(dir) {   // catalog.js → { '폴더': {book, unit} }
  const w = { addEventListener() {} }, map = {};
  try { vm.runInNewContext(fs.readFileSync(path.join(dir, 'assets', 'catalog.js'), 'utf8'), { window: w, document: { addEventListener() {}, querySelector() { return null; } }, console }); } catch (e) { console.warn('catalog 읽기 실패', dir, e.message); }
  for (const g of w.CATALOG || []) for (const u of g.units || []) {
    const book = g.book || g.grade || g.id, unit = u.title || '';
    if (u.dir) map[`${g.id}/${u.dir}`] = { book, unit };
    for (const it of u.items || []) if (typeof it.href === 'string') { const d = path.posix.dirname(it.href.split('#')[0]); if (!map[d]) map[d] = { book, unit }; }
  }
  return map;
}
function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue; const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out); else if (/^app-[\w-]+\.html$/.test(e.name)) out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out;
}
const refsOf = (html) => [...html.matchAll(/(?:src|href)\s*=\s*"([^"#?]+)"/g)].map(m => m[1]).filter(u => !/^(?:[a-z]+:|\/\/|\/)/i.test(u));
function copy(site, rel, done) {
  if (done.has(rel)) return; done.add(rel);
  const from = path.join(site.dir, rel), to = path.join(OUT, site.id, rel);
  if (!from.startsWith(site.dir) || !fs.existsSync(from) || !fs.statSync(from).isFile()) return;
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to);
  if (/\.(html|css)$/.test(rel)) { const t = fs.readFileSync(from, 'utf8'); const R = rel.endsWith('.css') ? [...t.matchAll(/url\(\s*['"]?([^'")#?]+)/g)].map(m => m[1]).filter(u => !/^(?:[a-z]+:|\/\/|\/)/i.test(u)) : refsOf(t);
    for (const u of R) copy(site, path.posix.normalize(path.posix.join(path.posix.dirname(rel), u)), done); }
}

fs.rmSync(OUT, { recursive: true, force: true });
const list = [];
for (const s of SITES) {
  if (!fs.existsSync(s.dir)) { console.warn('저장소가 없어 건너뜀:', s.dir); continue; }
  const cat = catalog(s.dir), done = new Set(), apps = walk(s.dir).sort();
  for (const rel of apps) {
    const html = fs.readFileSync(path.join(s.dir, rel), 'utf8'), d = path.posix.dirname(rel), top = rel.split('/')[0];
    const t = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || rel).split(/\s[·—|-]\s/)[0].trim().slice(0, 40);
    const m = cat[d] || cat[top] || { book: top, unit: d };
    list.push({ s: s.id, p: rel, t, b: String(m.book || top), u: String(m.unit || d) });
    copy(s, rel, done);
  }
  console.log(`${s.name}: 앱 ${apps.length}개 · 복사한 파일 ${done.size}개`);
}
fs.writeFileSync(path.join(ROOT, 'public', 'rides.json'), JSON.stringify({ sites: Object.fromEntries(SITES.map(s => [s.id, { name: s.name, url: s.url }])), list }));
console.log('놀이기구', list.length, '개 → public/rides.json');
