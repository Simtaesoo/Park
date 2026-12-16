import { equipment } from './equipment.js';
import { hitsNeeded, tipLife, inWild } from './grove.js';
import { actChibi } from './chibi.js';
import { items, recipes, power, nodes, locker, wildlife, roaming } from './grove.js';
import { field, colors } from './field.js';

export function inventory(T, S, W, me, toast, stop, respawn, active) {
  const gear = equipment(T, S, me);
  let ready = 0;
  const world = field(T, S, W, me),
    p = me.holder.position;
  const btn = document.getElementById('bBag'),
    dialog = document.createElement('dialog');
  dialog.id = 'bagPanel';
  document.body.append(dialog);
  let s = { bag: {}, drops: [], cool: {}, progress: {}, occupied: [], hp: 100 },
    busy = false,
    offset = 0,
    tab = '',
    pin = '',
    number,
    chosen,
    notice = '',
    lastHit = 0;
  const time = () => Date.now() + offset,
    dist = (q) => Math.hypot(q.x - p.x, q.z - p.z);
  async function send(op, options = {}) {
    if (busy) return;
    busy = true;
    if (op === 'gather') actChibi(me.g, nodes[options.i].k === 'tree' ? 'swing' : 'place', 0.42);
    try {
      const r = await fetch('/api/bag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ op, v: s.v, x: p.x, z: p.z, token: s.token, ...options }),
      });
      if (!r.ok) throw Error();
      const response = await r.json();
      if (op === 'hunt')
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, ready - performance.now() - 100)));
      s = response;
      offset = s.now - Date.now();
      world.sync(s.drops);
      btn.innerHTML = '🎒 ' + Object.keys(s.bag).length + '/15<small>♥ ' + s.hp + '</small>';
      if (s.equipped)
        btn.firstChild.textContent = s.equipped === 'arrow' ? '🏹 ' + s.tipLeft + '/' + tipLife : '🗡️ 돌칼';
      if (s.dead) {
        dialog.close();
        respawn();
      }
      if (s.box && tab === 'pin') tab = 'box';
      if (tab === 'box' && !s.box) tab = 'lock';
      if (dialog.open) {
        notice = s.msg;
        draw();
      } else if (s.token) setTimeout(() => send('close'), 0);
      else if (s.msg) toast(s.msg);
    } catch {
      notice = '저장 상태를 확인할 수 없어요. 가방을 다시 열어 주세요.';
      if (dialog.open) {
        if (tab === 'box' && !s.box) tab = 'lock';
        draw();
      } else toast(notice);
    } finally {
      busy = false;
    }
  }
  const action = (label, fn, disabled = false) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.disabled = disabled;
    b.onclick = fn;
    return b;
  };
  function go(t) {
    tab = t;
    notice = '';
    chosen = null;
    pin = '';
    draw();
  }
  function show(t) {
    if (!active() || dialog.open) return;
    stop();
    tab = t;
    chosen = null;
    pin = '';
    notice = '';
    dialog.textContent = '저장한 물건을 불러오는 중…';
    dialog.showModal();
    if (!busy) send('read');
  }
  dialog.onclose = () => {
    tab = '';
    pin = '';
    if (s.token) send('close');
  };
  btn.onclick = () => show('bag');
  function draw() {
    const title = {
      bag: '🎒 내 가방 · ' + Object.keys(s.bag).length + '/15',
      craft: '🛠️ 조합과 제작',
      lock: '학교 사물함',
      pin: number + '번 · ' + (s.num ? '잠금 해제' : '새 비밀번호 설정'),
      box: s.num + '번 사물함',
    }[tab];
    dialog.innerHTML = '<button style="float:right" aria-label="닫기">✕</button><h2>' + title + '</h2>';
    dialog.firstChild.onclick = () => dialog.close();
    function el(tag, txt = '', cls = '') {
      const e = document.createElement(tag);
      e.className = cls;
      e.textContent = txt;
      dialog.append(e);
      return e;
    }
    function slots(obj, size, from) {
      const grid = el('div', '', 'slots');
      for (const [k, q] of Object.entries(obj)) {
        const b = action('', () => {
          chosen = { k, from };
          draw();
        });
        const [icon, name] = items[k].split(' ');
        b.innerHTML = '<b>' + icon + '</b>' + name + ' ×' + q;
        if (chosen?.k === k && chosen.from === from) b.style.outline = '2px solid #278466';
        grid.append(b);
      }
      while (grid.children.length < size) grid.append(document.createElement('span'));
    }
    if (tab === 'bag' || tab === 'box') {
      el('small', '♥ ' + s.hp + '/100　·　종류당 100개까지　·　아이템을 선택하세요');
      if (tab === 'box') el('strong', '내 가방');
      if (tab === 'bag') {
        const slot = el('div', '무기 장착칸', 'row weaponSlot');
        const name = s.equipped ? items[s.equipped] + ' ×' + s.bag[s.equipped] : '비어 있음';
        const label = document.createElement('strong');
        label.textContent = name;
        slot.append(label);
        if (s.equipped) slot.append(action('해제', () => send('equip', { k: null })));
        if (s.bag.arrow || s.bag.tip)
          el(
            'small',
            '화살은 계속 사용해요 · 화살촉 ' +
              (s.bag.tip || 0) +
              '개 · 현재 내구도 ' +
              s.tipLeft +
              '/' +
              tipLife,
          );
        el(
          'small',
          s.equipped
            ? s.equipped === 'arrow'
              ? 'Shift + 오른쪽 또는 왼쪽 클릭 발사 · 바닥 클릭 이동 · Q 해제'
              : '클릭 찌르기 · Shift + 클릭 이동 · Q 해제'
            : '가방의 화살이나 돌칼을 선택하고 장착하세요.',
        );
      }
      slots(s.bag, 15, 'bag');
      if (tab === 'box') {
        el('strong', '보관 중 · ' + Object.keys(s.box).length + '종');
        slots(s.box, 5, 'box');
      }
      if (chosen) {
        const { k, from } = chosen,
          q = s[from][k];
        if (q) {
          const row = el('div', items[k] + (power[k] ? ' · 성능 25%' : ''), 'row');
          if (tab === 'box') {
            const input = document.createElement('input');
            input.type = 'number';
            input.min = 1;
            input.max = q;
            input.value = q;
            row.append(
              input,
              action(from === 'bag' ? '맡기기' : '꺼내기', () =>
                send(from === 'bag' ? 'deposit' : 'withdraw', { k, n: +input.value }),
              ),
            );
          } else if (['food', 'fruit'].includes(k))
            row.append(action('먹기 +25', () => send('eat', { k }), s.hp === 100));
          else if (['knife', 'arrow'].includes(k))
            row.append(
              action(k === s.equipped ? '장착 중' : '장착', () => send('equip', { k }), k === s.equipped),
            );
          else if (k === 'axe') el('small', '대상 가까이에서 상호작용 버튼으로 사용해요.');
        }
      }
      if (tab === 'bag') {
        el('div', '', 'row').append(
          action('조합 · 제작', () => go('craft')),
          action('학교 사물함', () => go('lock'), dist(locker) > 4.5),
        );
        el(
          'small',
          '지도에서 채집 숲을 찾아보세요. 야생동물 근처에서 쓰러지면 가방이 그 자리에 남아요. 사물함은 학교 본관 앞에서 열 수 있어요.',
        );
      } else dialog.append(action('잠그고 닫기', () => dialog.close()));
    } else if (tab === 'craft') {
      for (const [k, cost] of Object.entries(recipes)) {
        if (k === 'arrow')
          el('h3', s.bag.bench ? '작업대 · 사용 가능' : '🔒 작업대를 만들어 가방에 넣으세요');
        const ok = Object.entries(cost).every(([id, n]) => s.bag[id] >= n);
        const row = el('div', '', 'row'),
          label = document.createElement('div');
        label.textContent =
          items[k] +
          (k === 'tip' ? ' ×2 · 개당 ' + tipLife + '회' : '') +
          (power[k] ? ' · 성능 ' + power[k] + '%' : '');
        const sub = document.createElement('small');
        sub.textContent = Object.entries(cost)
          .map(([id, n]) => items[id] + ' ' + (s.bag[id] || 0) + '/' + n)
          .join('　');
        label.append(sub);
        row.append(
          label,
          action(
            '만들기',
            () => send('craft', { k }),
            !ok || (!s.bag.bench && !['axe', 'bench'].includes(k)),
          ),
        );
      }
      dialog.append(action('← 가방', () => go('bag')));
    } else if (tab === 'lock') {
      el(
        'small',
        s.num
          ? '내 사물함 · ' + s.num + '번'
          : '빈 칸을 골라 4자리 번호를 등록하세요. 한 사람당 한 칸이에요.',
      );
      const grid = el('div', '', 'slots locks');
      for (let i = 1; i <= 30; i++) {
        const mine = s.num === i,
          used = s.occupied.includes(i);
        const b = action(
          String(i).padStart(2, '0') + ' ' + (mine ? '내 칸' : used ? '🔒' : '빈칸'),
          () => {
            number = i;
            go('pin');
          },
          !mine && (used || !!s.num),
        );
        b.style.setProperty('--stripe', colors[(i - 1) % 6]);
        grid.append(b);
      }
    } else if (tab === 'pin') {
      el('output', '●'.repeat(pin.length) + '○'.repeat(4 - pin.length));
      const pad = el('div', '', 'slots pad');
      for (const d of '123456789←0✓')
        pad.append(
          action(
            d,
            () => {
              if (d === '✓') {
                if (pin.length === 4) {
                  const code = pin;
                  pin = '';
                  send('unlock', { i: number, pin: code });
                }
              } else {
                pin = d === '←' ? pin.slice(0, -1) : (pin + d).slice(0, 4);
                draw();
              }
            },
            d === '✓' && pin.length !== 4,
          ),
        );
      dialog.append(action('← 사물함', () => go('lock')));
    }
    el('footer', notice);
  }
  function nearby() {
    if (!active() || dialog.open) return;
    const drop = s.drops.find((d) => dist(d) < 3);
    if (drop)
      return [
        'lost' + drop.id,
        drop.kind === 'tip' ? '🔸 사용한 화살촉 ×' + drop.bag.tip : '🎒 내 가방',
        '빈 공간만큼 회수합니다.',
        [[drop.kind === 'tip' ? '화살촉 줍기' : '회수하기', () => send('recover', { i: drop.id })]],
      ];
    if (dist(locker) < 4.5)
      return [
        'lock',
        '🔐 학교 사물함',
        '개인 물건을 안전하게 보관하세요.',
        [['사물함 열기', () => show('lock')]],
      ];
    if (p.z > -85) return;
    const t = time();
    if (p.x >= 6 && p.x <= 34) {
      const a = wildlife
        .map((name, i) => ({ name, i, d: dist(roaming(i, t)) }))
        .filter((a) => a.d < 7.5 && !(s.cool['a' + a.i] > t))
        .sort((a, b) => a.d - b.d)[0];
      if (a) {
        const { name, i } = a;
        const opts = s.equipped
          ? [[items[s.equipped] + ' 해제', () => send('equip', { k: null })]]
          : [['장착하기', () => show('bag')]];
        return [
          'wild' + i + s.v + opts.length,
          name + ' · ♥ ' + s.hp,
          (s.equipped
            ? s.equipped === 'arrow'
              ? 'Shift + 우클릭 발사 · '
              : '클릭 찌르기 · Shift + 클릭 이동 · '
            : '가까이 닿으면 체력이 줄어요 · ') +
            (s.progress['a' + i] || 0) / 25 +
            '/' +
            hitsNeeded(i),
          opts,
        ];
      }
    }
    const i = nodes
      .map((q, i) => ({ i, d: dist(q) }))
      .filter((a) => a.d < 2.95 && !(s.cool[a.i] > t))
      .sort((a, b) => a.d - b.d)[0]?.i;
    if (i === undefined) return;
    const k = nodes[i].k,
      tree = k === 'tree';
    return [
      'node' + i + '-' + s.v,
      tree ? '🌲 나무' : items[k],
      tree ? '돌도끼 · 벌목 ' + (s.progress[i] || 0) + '%' : '가방에 넣기',
      [
        tree && !s.bag.axe
          ? ['조합창', () => show('craft')]
          : [tree ? '벌목' : '줍기', () => send('gather', { i })],
      ],
    ];
  }
  return {
    arrowReady: () => s.equipped === 'arrow' && active() && !dialog.open,
    hold: stop,
    onAnimal: (ray) => inWild(p) && world.aim(ray),
    aim(ray, ground) {
      if (s.equipped === 'arrow' && !inWild(p)) {
        toast('야생동물 숲에서 발사할 수 있어요.');
        return true;
      }
      if (!active() || dialog.open || !s.equipped || !inWild(p)) return false;
      if (busy || performance.now() < ready) return true;
      if (s.equipped === 'arrow' && !s.tipLeft) {
        toast('화살촉이 없어요. 작업대에서 돌 1개로 2개를 만드세요.');
        return true;
      }
      const q = world.aim(ray) || ground;
      if (!q) return true;
      const angle = Math.atan2(q.x - p.x, q.z - p.z),
        at = time();
      stop();
      ready = performance.now() + Math.max(350, gear.start(s.equipped, angle, at, s.cool));
      send('hunt', { k: s.equipped, angle, at });
      return true;
    },
    load: () => send('read'),
    nearby,
    key(e) {
      if (dialog.open) return true;
      if (e.code === 'KeyQ' && s.equipped && !e.repeat) {
        send('equip', { k: null });
        return true;
      }
      if (e.code === 'KeyB') {
        show('bag');
        return true;
      }
      if (e.code === 'KeyE' && !e.repeat) {
        const c = nearby();
        if (c) {
          c[3][0][1]();
          return true;
        }
      }
    },
    tick() {
      const t = time();
      gear.tick(active() ? s.equipped : null);
      world.tick(s, t, dialog.open && tab === 'box' ? s.num : 0);
      if (!active() || busy || p.z > -85 || p.x < 6 || p.x > 34 || t < lastHit + 1650) return;
      const i = wildlife.findIndex((_, i) => !(s.cool['a' + i] > t) && dist(roaming(i, t)) < 2.15);
      if (i >= 0) {
        lastHit = t;
        send('hit', { i });
      }
    },
    mark(g, { X, Y }) {
      g.save();
      g.font = '18px sans-serif';
      g.textAlign = 'center';
      for (const d of s.drops) g.fillText(d.kind === 'tip' ? '🔸' : '🎒', X(d.x), Y(d.z) + 6);
      g.restore();
    },
  };
}
