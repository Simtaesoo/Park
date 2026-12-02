/* 카메라 몸 인식 입력 (CamIn, 2026-11-03) — 모션인식 게임 공통.
   - 카메라 영상은 이 기기 브라우저 안에서만 처리하고 저장·전송하지 않는다(로그인·서버 없음).
   - 인식: MediaPipe Tasks Vision(Apache-2.0)을 카메라를 켤 때만 CDN에서 불러온다. 실패하면 마우스·터치로 대신 한다.
   사용:
     const cam = CamIn({task: 'pose' | 'hand', people: 1});
     await cam.start()  → true/false (권한 거부·불러오기 실패면 false, cam.err 에 까닭)
     cam.read()         → [{x, y, lm}] 사람(손)마다 기준점(거울처럼 좌우 뒤집은 0~1 좌표). 몸: 두 어깨 가운데, 손: 검지 끝
     cam.preview(g, x, y, w, h, {skel: true})  무대에 작은 거울 화면과 뼈대 그리기
     cam.stop() */
window.CamIn = (o) => {
  o = Object.assign({task: 'pose', people: 1}, o || {});
  const VER = '0.10.14', CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
  const MODEL = o.task === 'hand' ? 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
    : 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  const POSE_BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  const HAND_BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
  let video = null, stream = null, lmk = null, last = [], lastT = -1, on = false;
  const api = {on: false, err: '', loading: false,
    async start(){ if (on) return true; api.loading = true; api.err = '';
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('이 브라우저는 카메라를 쓸 수 없어요');
        stream = await navigator.mediaDevices.getUserMedia({video: {width: 640, height: 480, facingMode: 'user'}, audio: false});
        video = document.createElement('video'); video.playsInline = true; video.muted = true; video.srcObject = stream; await video.play();
        const V = await import(`${CDN}/vision_bundle.mjs`), fs = await V.FilesetResolver.forVisionTasks(`${CDN}/wasm`);
        const base = {baseOptions: {modelAssetPath: MODEL, delegate: 'GPU'}, runningMode: 'VIDEO'};
        lmk = o.task === 'hand' ? await V.HandLandmarker.createFromOptions(fs, Object.assign(base, {numHands: o.people}))
          : await V.PoseLandmarker.createFromOptions(fs, Object.assign(base, {numPoses: o.people}));
        on = api.on = true; api.loading = false; return true;
      } catch (e) { api.err = e && e.name === 'NotAllowedError' ? '카메라 사용을 허락하지 않았어요' : e && e.name === 'NotFoundError' ? '카메라를 찾지 못했어요' : '몸 인식 도구를 불러오지 못했어요(인터넷 연결 확인)'; api.stop(); api.loading = false; return false; } },
    stop(){ on = api.on = false; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; if (lmk && lmk.close) try { lmk.close(); } catch (e) {} lmk = null; last = []; },
    read(){ if (!on || !video || video.readyState < 2) return last; const t = performance.now(); if (t - lastT < 30) return last; lastT = t;
      try { const r = lmk.detectForVideo(video, t), L = o.task === 'hand' ? (r.landmarks || []) : (r.landmarks || []);
        last = L.map(lm => { const m = lm.map(p => ({x: 1 - p.x, y: p.y, v: p.visibility == null ? 1 : p.visibility})); const k = o.task === 'hand' ? m[8] : {x: (m[11].x + m[12].x) / 2, y: (m[11].y + m[12].y) / 2}; return {x: k.x, y: k.y, lm: m}; }).sort((a, b) => a.x - b.x);
      } catch (e) {}
      return last; },
    preview(g, x, y, w, h, opt){ opt = opt || {}; if (!on || !video) return; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w, y); g.scale(-1, 1); g.globalAlpha = opt.alpha == null ? .9 : opt.alpha; g.drawImage(video, 0, 0, w, h); g.restore();
      if (opt.skel !== false) { const B = o.task === 'hand' ? HAND_BONES : POSE_BONES; g.save(); g.lineWidth = 3; g.lineCap = 'round'; last.forEach((p, i) => { g.strokeStyle = (opt.colors || ['#ffcc33', '#4fd1ff'])[i % 2]; B.forEach(([a, b]) => { const A = p.lm[a], Bp = p.lm[b]; if (!A || !Bp || A.v < .4 || Bp.v < .4) return; g.beginPath(); g.moveTo(x + A.x * w, y + A.y * h); g.lineTo(x + Bp.x * w, y + Bp.y * h); g.stroke(); }); }); g.restore(); }
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.strokeRect(x, y, w, h); }
  };
  return api;
};
