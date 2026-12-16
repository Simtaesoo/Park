import { play, digest } from './inventory.js';
/* 쉼표 공원 Cloudflare 워커
   - /api/enter (POST {pass}): 02 가 만든 5분 입장권을 확인하고(서명 · 기한 · 한 번만) 12시간 세션 쿠키를 준다.
   - /api/me: 세션이 있는지만 알려 준다(누구인지는 알려 주지 않음).
   - /ws: 세션 쿠키가 있는 사람만 같이 놀기 방(ParkRoom)으로 잇는다. 방에는 가명 id 만 넘긴다.
   - 그 밖의 주소는 public/ 의 정적 파일(워커를 거치지 않아 무료 요청 수에 세지 않음).
   비밀 값: PARK_KEY (Cloudflare → park 워커 → Settings → Variables and Secrets, Secret). 02(Vercel)의 PARK_KEY 와 같은 값. */
import { DurableObject } from 'cloudflare:workers';
import { RoomCore } from './park-room.js';
import { openPass, makeSession, openSession, SESS_MS } from './pass.js';

const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const room = env => env.PARK.get(env.PARK.idFromName('school'));   // 학교에 방 하나
const cookie = (req, name) => { const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)')); return m ? m[1] : ''; };

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, key = env.PARK_KEY || '';
    if (path === '/api/enter') {
      if (req.method !== 'POST') return json({ error: 'method' }, 405);
      if (!key) return json({ error: '체험관이 아직 준비 중이에요.' }, 503);
      const origin = req.headers.get('origin'); if (origin && origin !== url.origin) return json({ error: 'origin' }, 403);
      let b = null; try { b = await req.json(); } catch (e) {}
      const pass = await openPass(key, b && b.pass);
      if (!pass) return json({ error: '입장권이 틀리거나 시간이 지났어요. 02에서 다시 눌러 주세요.' }, 401);
      const used = await (await room(env).fetch('https://room/use', { method: 'POST', body: JSON.stringify({ n: pass.n, exp: pass.exp }) })).json();
      if (!used.ok) return json({ error: '이미 쓴 입장권이에요. 02에서 다시 눌러 주세요.' }, 401);
      const s = await makeSession(key, pass.p);
      return json({ ok: true }, 200, { 'set-cookie': `ps=${s}; Path=/; Max-Age=${SESS_MS / 1000}; HttpOnly; Secure; SameSite=Lax` });
    }
    if (path === '/api/me') return json({ ok: !!(key && await openSession(key, cookie(req, 'ps'))) });
    if (path === '/api/bag') {
      if (req.method !== 'POST' || req.headers.get('origin') !== url.origin) return json({},403);
      const session = key && await openSession(key,cookie(req,'ps'));
      if (!session) return json({},401);
      const a = await req.json().catch(()=>null);
      if (!a || typeof a.op !== 'string' || JSON.stringify(a).length>1024) return json({},400);
      const hash = a.op==='unlock' && typeof a.pin==='string' && /^[0-9]{4}$/.test(a.pin)
        ? await digest(key,session.p,a.i,a.pin) : null;
      delete a.pin;
      return room(env).fetch('https://room/bag',{method:'POST',body:JSON.stringify({pid:session.p,a,hash})});
    }
    if (path === '/ws') {
      if ((req.headers.get('upgrade') || '').toLowerCase() !== 'websocket') return new Response('', { status: 426 });
      const origin = req.headers.get('origin'); if (origin && origin !== url.origin) return new Response('', { status: 403 });
      const s = key && await openSession(key, cookie(req, 'ps')); if (!s) return new Response('', { status: 401 });
      return room(env).fetch('https://room/ws?pid=' + encodeURIComponent(s.p), req);
    }
    return env.ASSETS.fetch(req);
  },
};

/* 같이 놀기 방 하나 = 이 객체 하나. WebSocket Hibernation API — 조용할 때는 잠들어 사용 시간이 늘지 않는다.
   저장소에는 '쓴 입장권 번호'(5분 뒤 지움)와 오늘 사용량(날짜 · 요청 수 · 깨어 있던 초)및 개인 가방 · 사물함 · 회수 위치를 둔다. 대화는 저장하지 않는다. */
export class ParkRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.core = new RoomCore({
      list: () => ctx.getWebSockets(), alive: ws => ws.readyState === 1,
      att: ws => { try { return ws.deserializeAttachment(); } catch (e) { return null; } },
      put: (ws, o) => { try { ws.serializeAttachment(o); } catch (e) {} },
      send: (ws, s) => { try { ws.send(s); } catch (e) {} }, close: (ws, c, w) => { try { ws.close(c, w); } catch (e) {} },
      now: () => Date.now(), save: u => { ctx.storage.put('use', u).catch(() => {}); } });
    ctx.blockConcurrencyWhile(async () => { this.core.load(await ctx.storage.get('use')); });
    try { ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } catch (e) {}   // 연결 유지 신호는 객체를 깨우지 않음
  }
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === '/bag') {
      const {pid,a,hash}=await req.json();
      return json(await this.ctx.storage.transaction(tx=>play(tx,pid,a,hash)));
    }
    if (u.pathname === '/use') {   // 입장권 한 번만: 쓴 번호를 기한까지 기억
      const { n, exp } = await req.json(), st = this.ctx.storage, k = 'n:' + n, now = Date.now();
      if (await st.get(k)) return json({ ok: false });
      await st.put(k, exp);
      const old = await st.list({ prefix: 'n:', limit: 200 }); const gone = [...old].filter(([, e]) => e < now).map(([kk]) => kk); if (gone.length) await st.delete(gone);
      return json({ ok: true });
    }
    if (u.pathname === '/status') return json(this.core.status());
    if (u.pathname !== '/ws') return new Response('', { status: 404 });
    const pid = u.searchParams.get('pid') || '', why = this.core.canJoin(pid);
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    if (why !== 'ok') { server.send(JSON.stringify({ t: 'deny', why })); server.close(4003, why); }
    else this.core.add(server, pid);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, m) { if (typeof m === 'string') this.core.msg(ws, m); }
  webSocketClose(ws) { this.core.drop(ws); }
  webSocketError(ws) { this.core.drop(ws); }
}
