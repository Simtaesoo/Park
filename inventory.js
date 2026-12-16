import {
  hitsNeeded,
  tipLife,
  trace,
  inWild,
  items,
  recipes,
  power,
  locker,
  nodes,
  wildlife,
  roaming,
} from './public/grove.js';

export async function digest(key, pid, n, pin) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  return Array.from(
    new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(JSON.stringify(['locker', pid, n, pin])))),
  ).join('.');
}
const count = (o) => Object.keys(o).length;
function put(b, k, n, limit = 15) {
  if ((!(k in b) && count(b) >= limit) || (b[k] || 0) + n > 100) return false;
  b[k] = (b[k] || 0) + n;
  return true;
}
function take(b, k, n) {
  if (!(b[k] -= n)) delete b[k];
}
function transfer(from, to, k, n, limit) {
  if (!Number.isInteger(n) || n < 1 || !(from[k] >= n) || !put(to, k, n, limit)) return false;
  take(from, k, n);
  return true;
}

// One storage transaction covers ownership, inventory and all transfers.
export async function play(db, pid, a, hash, now = Date.now()) {
  const key = 'bag:' + pid,
    s = (await db.get(key)) || { bag: {}, hp: 100, cool: {}, progress: {}, drops: [], box: {}, v: 0 };
  const owners = (await db.get('lockers')) || {};
  const { op, i, k, n, x, z } = a,
    b = s.bag;
  const near = (p, d) => Number.isFinite(x) && Number.isFinite(z) && Math.hypot(x - p.x, z - p.z) <= d;
  // The first entry is used first. Transfer the remaining uses with each tip.
  s.tips ??= [];
  s.storedTips ??= [];
  const valid = typeof k === 'string' && Object.hasOwn(items, k);
  const atLocker = near(locker, 4.5);
  const unlocked = atLocker && s.token && a.token === s.token && now < s.until;
  function view(msg = '', open = false) {
    const { bag, hp, cool, progress, drops, v, num } = s;
    return {
      bag,
      tipLeft: s.tips[0] || 0,
      equipped: s.equipped || null,
      hp,
      cool,
      progress,
      drops,
      v,
      num,
      now,
      msg,
      occupied: Object.keys(owners).map(Number),
      ...(open ? { box: s.box, token: s.token } : {}),
    };
  }
  if (op === 'read') return view();
  if (a.v !== s.v) return view('저장 상태를 갱신했어요. 다시 시도하세요.');
  let msg = '',
    open = false,
    dead = false;
  if (op === 'unlock' && atLocker && Number.isInteger(i) && i >= 1 && i <= 30 && hash) {
    if (s.num && s.num !== i) return view('내 사물함은 ' + s.num + '번이에요.');
    if (owners[i] && owners[i] !== pid) return view('이미 사용 중이에요.');
    if (s.block > now) return view('잠시 후 다시 시도하세요.');
    if (!s.num) {
      owners[i] = pid;
      s.num = i;
      s.hash = hash;
      await db.put('lockers', owners);
    }
    if (hash !== s.hash) {
      s.fail = (s.fail || 0) + 1;
      if (s.fail >= 5) {
        s.block = now + 60000;
        s.fail = 0;
      }
      msg = '비밀번호를 확인하세요.';
    } else {
      s.fail = 0;
      s.token = crypto.randomUUID();
      s.until = now + 300000;
      open = true;
    }
  } else if (op === 'close' && a.token === s.token && s.token) {
    delete s.token;
  } else if (unlocked && ['deposit', 'withdraw'].includes(op) && valid) {
    const ok = op === 'deposit' ? transfer(b, s.box, k, n, 50) : transfer(s.box, b, k, n, 15);
    if (!ok) return view('수량 또는 빈칸을 확인하세요.', true);
    if (k === 'tip') {
      const [src, dest] = op === 'deposit' ? [s.tips, s.storedTips] : [s.storedTips, s.tips];
      dest.push(...src.splice(0, n));
    }
    open = true;
  } else if (op === 'craft' && valid && Object.hasOwn(recipes, k)) {
    if (!['axe', 'bench'].includes(k) && !b.bench) return view('작업대가 필요해요.');
    const costs = Object.entries(recipes[k]);
    if (costs.some(([id, q]) => !(b[id] >= q))) return view('재료가 부족해요.');
    const next = { ...b };
    for (const [id, q] of costs) take(next, id, q);
    const output = k === 'tip' ? 2 : 1;
    if (!put(next, k, output)) return view('가방이 가득 찼어요.');
    if (k === 'tip') s.tips.push(tipLife, tipLife);
    s.bag = next;
    msg = items[k] + (k === 'tip' ? ' ×2' : '') + ' 제작 완료';
  } else if (op === 'eat' && ['fruit', 'food'].includes(k) && b[k] && s.hp < 100) {
    take(b, k, 1);
    s.hp = Math.min(100, s.hp + 25);
    msg = '체력을 회복했어요.';
  } else if (op === 'recover') {
    const drop = s.drops.find((d) => d.id === i);
    if (!drop || !near(drop, 3)) return view('가방 가까이로 이동하세요.');
    for (const [id, q] of Object.entries(drop.bag)) {
      const qty = Math.min(q, 100 - (b[id] || 0));
      if (transfer(drop.bag, b, id, qty, 15) && id === 'tip') s.tips.push(...drop.tips.splice(0, qty));
    }
    s.drops = s.drops.filter((d) => count(d.bag));
    msg = count(drop.bag)
      ? '남은 물건은 여기에 보관돼요.'
      : drop.kind === 'tip'
        ? '화살촉 회수 완료'
        : '가방 회수 완료';
  } else if (op === 'gather' && Number.isInteger(i) && nodes[i] && near(nodes[i], 3)) {
    const id = nodes[i].k;
    if (s.cool[i] > now || s.next > now) return view('잠시 기다려 주세요.');
    if (id === 'tree') {
      if (!b.axe) return view('돌도끼를 먼저 만드세요.');
      const p = (s.progress[i] || 0) + power.axe;
      if (p < 100) {
        s.progress[i] = p;
        msg = '벌목 ' + p + '%';
      } else {
        if (!put(b, 'wood', 5) || !put(b, 'twig', 2)) return view('나무 5개와 가지 2개 공간이 필요해요.');
        s.progress[i] = 0;
        s.cool[i] = now + 60000;
        msg = '나무 +5 · 나뭇가지 +2';
      }
    } else {
      if (!put(b, id, 1)) return view('가방이 가득 찼어요.');
      s.cool[i] = now + 20000;
      msg = items[id] + ' +1';
    }
    s.next = now + 300;
  } else if (op === 'equip' && (k === null || (['knife', 'arrow'].includes(k) && b[k]))) {
    s.equipped = k;
    msg = k ? items[k] + ' 장착 완료' : '장착 해제';
  } else if (
    op === 'hunt' &&
    inWild(a) &&
    s.equipped === k &&
    ['knife', 'arrow'].includes(k) &&
    b[k] &&
    Number.isFinite(a.angle)
  ) {
    if (s.next > now) return view('잠시 기다려 주세요.');
    const start = Number.isFinite(a.at) ? Math.max(now - 250, Math.min(now, a.at)) : now;
    const result = trace(a, a.angle, k, start, s.cool);
    if (k === 'arrow' && !s.tips.length) return view('작업대에서 화살촉을 만드세요.');
    if (result.i < 0) msg = '빗나갔어요';
    else {
      const id = 'a' + result.i;
      const score = (s.progress[id] || 0) + power[k];
      const required = hitsNeeded(result.i);
      s.arrowHits ??= {};
      const arrows = (s.arrowHits[id] || 0) + (k === 'arrow' ? 1 : 0);
      if (score >= required * 25) {
        if (!put(b, 'food', 1)) {
          return view('가방을 비워 주세요.');
        }
        s.progress[id] = 0;
        s.cool[id] = now + 45000;
        msg = wildlife[result.i] + ' · 사냥 완료 · 고기 +1';
        // Pool spent hits into worn tips. Misses never create loot.
        if (arrows) {
          const tips = [];
          for (let left = arrows; left > 0; left -= tipLife) tips.push(Math.min(tipLife - 1, left));
          const { x, z } = roaming(result.i, start + result.ms);
          s.drops.push({ kind: 'tip', id: s.v, x, z, bag: { tip: tips.length }, tips });
          msg += ' · 화살촉 줍기 가능';
        }
        delete s.arrowHits[id];
      } else {
        s.arrowHits[id] = arrows;
        s.progress[id] = score;
        msg = wildlife[result.i] + ' · 명중 ' + score / 25 + ' / ' + required;
      }
    }
    if (k === 'arrow' && --s.tips[0] === 0) {
      take(b, 'tip', 1);
      s.tips.shift();
      msg += s.tips.length ? ' · 새 화살촉 장착' : ' · 화살촉 소진';
    }
    s.next = now + Math.max(350, result.ms);
  } else if (Number.isInteger(i) && wildlife[i] && inWild(a)) {
    const pos = roaming(i, now),
      id = 'a' + i;
    if (s.cool[id] > now) return view();
    if (op === 'hit' && near(pos, 2.6) && !(s.hurt > now)) {
      s.hp -= 20;
      s.hurt = now + 1600;
      msg = '체력 −20';
      if (s.hp <= 0) {
        if (count(b)) s.drops.push({ id: s.v, x, z, bag: b, tips: s.tips });
        s.bag = {};
        s.tips = [];
        s.hp = 100;
        s.hurt = now + 8000;
        dead = true;
        msg = '광장에서 부활했어요. 지도에서 가방을 찾아보세요.';
      }
    } else return view();
  } else return view('거리 또는 잠금 상태를 확인하세요.');
  if (!s.bag[s.equipped]) s.equipped = null;
  s.v++;
  await db.put(key, s);
  return { ...view(msg, open), dead };
}
