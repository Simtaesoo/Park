/* 쉼표 공원 '같이 놀기' 방 — worker.js 의 ParkRoom(Durable Object)이 쓰는 핵심 로직.
   science · history 의 island-room.js 원칙을 따른다.
   - 서버는 메시지를 전달만 한다. 위치 · 말은 메모리(연결에 붙은 메모)에만 있고 저장하지 않는다.
   - 들어오는 사람은 worker.js 가 입장권 세션으로 확인한 가명 id(pid)뿐이다. 실명 · 교사 번호는 여기까지 오지 않는다.
   - 학교에 방 하나, 늘 열려 있다. 최대 100명. 같은 pid 가 다시 들어오면 앞 연결을 닫는다(한 사람 한 캐릭터).
   - 사용량: 서버 타이머(setInterval) 없음. 위치는 메시지가 들어올 때 0.5초가 지났으면 묶어서 보낸다. 조용하면 잠든다(Hibernation).
   이 파일은 Node 에서도 시험할 수 있게 Cloudflare 전용 기능을 쓰지 않는다(io 로 받음). */
import { cleanLook, cleanNick, NICKS } from './public/look.js';

export const ROOM_SIZE = 100;
export const FLUSH = 500;                       // 위치 묶어 보내기 간격(ms)
export const BOUND = { x: 240, z: 104 };        // 체험관 끝(이 밖의 위치는 버림) — public/world.js 의 BX · BZ 보다 조금 넓게
export const NEAR = 9;                          // 말이 들리는 거리(화면의 바닥 원과 같게)
export const SAY_LEN = 80, SAY_GAP = 1000;       // 한 번에 80자 · 1초에 한 번
/* 사용량 지킴이(T7): Cloudflare 무료 한도(하루 · UTC 0시 = 한국 오전 9시에 새로 셈)의 20%를 넘으면 새 입장을 막는다. 이미 들어온 사람은 그대로.
   - 방(Durable Object) 요청: 하루 100,000 → 20% = 20,000. 들어오는 WebSocket 메시지 20개 = 요청 1개, 입장 한 번 = 요청 2개(/use · /ws).
   - 깨어 있는 시간: 하루 13,000 GB-s → 20% = 2,600 GB-s. 128 MB 로 어림하면 약 20,800초. 메시지 사이 10초가 넘으면 그 사이는 잠든 것으로 보고 10초만 센다.
   어림이 빗나가면 SHARE 를 낮춘다. 세는 값(날짜 · 요청 · 초)만 저장하고 누가 썼는지는 남기지 않는다. */
export const SHARE = .2, LIMIT = { req: 100000 * SHARE, sec: 13000 * SHARE / .125 };
const dayOf = t => new Date(t).toISOString().slice(0, 10);
const cleanSay = v => typeof v === 'string' ? [...v.normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, SAY_LEN).join('') : '';
const num = v => typeof v === 'number' && Number.isFinite(v);
const okPos = p => Array.isArray(p) && p.length === 3 && p.every(num) && Math.abs(p[0]) <= BOUND.x && Math.abs(p[1]) <= BOUND.z;
const r1 = v => Math.round(v * 10) / 10;

/* io: {list() 열린 연결들, alive(ws), att(ws), put(ws, o), send(ws, s), close(ws, code, why), now()} */
export class RoomCore {
  constructor(io) { this.io = io; this.pos = new Map(); this.last = 0; this.rate = new Map(); this.n = { in: 0, out: 0 }; this.use = { day: '', req: 0, sec: 0, at: 0 }; this.dirty = 0; }
  /* 사용량 */
  load(u) { if (u && typeof u === 'object' && typeof u.day === 'string') this.use = { day: u.day, req: +u.req || 0, sec: +u.sec || 0, at: +u.at || 0 }; }
  count(req) { const t = this.io.now(), d = dayOf(t), u = this.use; if (u.day !== d) { u.day = d; u.req = 0; u.sec = 0; u.at = 0; }
    u.req += req; u.sec += u.at ? Math.min(10, Math.max(0, (t - u.at) / 1000)) : 10; u.at = t;
    if (++this.dirty >= 200 || req >= 1) { this.dirty = 0; if (this.io.save) this.io.save({ ...u }); } }
  over() { const u = this.use; return u.day === dayOf(this.io.now()) && (u.req >= LIMIT.req || u.sec >= LIMIT.sec); }
  conns(except) { const a = []; for (const ws of this.io.list()) { if (ws === except || !this.io.alive(ws)) continue; const o = this.io.att(ws); if (o) a.push({ ws, a: o }); } return a; }
  status() { return { n: this.conns().length, max: ROOM_SIZE, rest: this.over() }; }
  canJoin(pid) { if (!pid) return 'nopass'; this.count(2); if (this.over()) return 'rest'; const c = this.conns(); return c.length - (c.some(x => x.a.pid === pid) ? 1 : 0) >= ROOM_SIZE ? 'full' : 'ok'; }
  send(ws, s) { this.n.out++; this.io.send(ws, typeof s === 'string' ? s : JSON.stringify(s)); }
  cast(s, except) { if (typeof s !== 'string') s = JSON.stringify(s); for (const c of this.conns(except)) if (c.a.j) this.send(c.ws, s); }
  info(a) { return { id: a.id, nick: a.nick, look: a.look, p: this.pos.get(a.id) || a.p || null }; }
  /* 새 연결 (canJoin 이 'ok' 일 때만). pid 는 worker 가 세션에서 꺼낸 가명 id */
  add(ws, pid) {
    for (const c of this.conns(ws)) if (c.a.pid === pid) { this.drop(c.ws); this.io.close(c.ws, 4000, 'replaced'); }
    let id = 0; for (const c of this.conns(ws)) id = Math.max(id, c.a.id); id++;
    this.io.put(ws, { pid, id, j: 0, nick: '', look: null, p: null });
  }
  drop(ws) { const a = this.io.att(ws); if (!a) return; this.io.put(ws, null); this.pos.delete(a.id); this.rate.delete(a.id); if (a.j) this.cast({ t: 'bye', id: a.id }, ws); }
  uniq(n, ws) { const used = new Set(this.conns(ws).filter(c => c.a.j).map(c => c.a.nick)); let out = n, k = 2; while (used.has(out)) out = [...n].slice(0, 5).join('') + k++; return out; }
  msg(ws, raw) {
    this.n.in++; this.count(1 / 20);
    const a = this.io.att(ws); if (!a || typeof raw !== 'string' || raw.length > 2000) return;
    const t = this.io.now(), r = this.rate.get(a.id) || { t, n: 0 }; if (t - r.t > 1000) { r.t = t; r.n = 0; } r.n++; this.rate.set(a.id, r);
    if (r.n > 60) { this.drop(ws); this.io.close(ws, 4005, 'flood'); return; } if (r.n > 20) return;
    let m; try { m = JSON.parse(raw); } catch (e) { return; } if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    if (m.t === 'hi') { if (a.j) return;
      a.nick = this.uniq(cleanNick(m.nick) || NICKS[(a.id - 1) % NICKS.length], ws); a.look = cleanLook(m.look); if (okPos(m.p)) { a.p = m.p.map(r1); this.pos.set(a.id, a.p); } a.j = 1; this.io.put(ws, a);
      this.send(ws, { t: 'hello', id: a.id, nick: a.nick, roster: this.conns(ws).filter(c => c.a.j).map(c => this.info(c.a)), max: ROOM_SIZE });
      this.cast({ t: 'join', ...this.info(a) }, ws); return; }
    if (!a.j) return;
    if (okPos(m.p)) this.pos.set(a.id, m.p.map(r1));
    if (m.t === 'look') { a.look = cleanLook(m.look); const n = cleanNick(m.nick); if (n && n !== a.nick) a.nick = this.uniq(n, ws); this.io.put(ws, a); this.cast({ t: 'look', id: a.id, nick: a.nick, look: a.look }); }
    else if (m.t === 'say') this.say(ws, a, m.s, t);
    else if (m.t === 'emo') this.cast({ t: 'emo', f: a.id, i: Math.max(0, Math.min(12, m.i | 0)) }, ws);
    this.flush();
  }
  /* 말: 저장하지 않고, 말한 사람 근처(NEAR)에 있는 사람에게만 보낸다. 근처 판단은 서버가 아는 위치로 */
  say(ws, a, raw, t) { const s = cleanSay(raw); if (!s || t - (a.sayAt || 0) < SAY_GAP) return; a.sayAt = t; this.io.put(ws, a);
    const P = id => this.pos.get(id) || null, mine = P(a.id) || a.p, msg = JSON.stringify({ t: 'say', f: a.id, s });
    for (const c of this.conns()) { if (!c.a.j) continue; const q = c.a.id === a.id ? mine : P(c.a.id) || c.a.p; if (c.a.id === a.id || (mine && q && Math.hypot(mine[0] - q[0], mine[1] - q[1]) <= NEAR)) this.send(c.ws, msg); } }
  /* 위치 묶어 보내기: 타이머 없이, 메시지가 올 때 0.5초가 지났으면 */
  flush() { const t = this.io.now(); if (!this.pos.size || t - this.last < FLUSH) return; this.last = t; const arr = [];
    for (const c of this.conns()) { const p = this.pos.get(c.a.id); if (!p || !c.a.j) continue; arr.push([c.a.id, ...p]); c.a.p = p; this.io.put(c.ws, c.a); }
    this.pos.clear(); if (arr.length) this.cast({ t: 'ps', a: arr }); }
}
