/* 광장 동물원: 사파리 테마의 경량 3D 모델 · 관람장 충돌 · 동물 움직임 */
export function buildZoo(T,S,W,opt={}) {
  const {add,lam,sprite}=W;
  const root=new T.Group(); root.name='plaza-zoo'; S.add(root);
  const pens=[], animals=[];
  const sphere=new T.SphereGeometry(1,opt.lowEnd?10:16,opt.lowEnd?7:12), box=new T.BoxGeometry(1,1,1), cyl=new T.CylinderGeometry(1,1,1,10);
  const part=(g,geo,c,x,y,z,sx,sy,sz)=>{const m=add(geo,lam(c),x,y,z,g,!opt.lowEnd);m.scale.set(sx,sy,sz);return m;};
  const ball=(g,c,x,y,z,a,b=a,d=a)=>part(g,sphere,c,x,y,z,a,b,d);
  const cube=(g,c,x,y,z,a,b,d)=>part(g,box,c,x,y,z,a,b,d);
  const tube=(g,c,x,y,z,a,b,d=a)=>part(g,cyl,c,x,y,z,a,b,d);
  function group(g,x=0,y=0,z=0){const n=new T.Group();n.position.set(x,y,z);g.add(n);return n;}
  function rail(g,x1,z1,x2,z2){
    const l=Math.hypot(x2-x1,z2-z1),a=Math.atan2(x2-x1,z2-z1);
    for(const y of [.40,.85,1.23])cube(g,'#a4774e',(x1+x2)/2,y,(z1+z2)/2,.12,.12,l).rotation.y=a;
    const n=Math.ceil(l/1.1);for(let i=0;i<=n;i++)cube(g,'#745235',x1+(x2-x1)*i/n,.70,z1+(z2-z1)*i/n,.16,1.40,.16);
  }
  function sign(g,title,sub,x,z,y=3.1){
    const s=sprite([[title,52,'#28533e'],[sub,30,'#725334']],440,128,undefined,.60);s.position.set(x,y,z);g.add(s);
  }
  function pen(x,z,title,sub,color){
    const g=group(root,x,0,z),hw=2.6,hd=2.5;g.name=title;
    cube(g,'#bca17d',0,.09,0,2*hw+.12,.17,2*hd+.12);
    cube(g,color,0,.18,0,2*hw,.13,2*hd);
    rail(g,-hw,-hd,hw,-hd);rail(g,-hw,hd,hw,hd);rail(g,-hw,-hd,-hw,hd);rail(g,hw,-hd,hw,hd);
    const solid={x,z,hw:hw+.08,hd:hd+.08};W.SOLID.push(solid);pens.push(solid);
    sign(g,title,sub,0,z<0?hd:-hd);
    return g;
  }
  function tree(g,x,z,bamboo=false){
    if(bamboo){for(let i=0;i<4;i++){const a=x+(i%2)*.23,b=z+Math.floor(i/2)*.22,h=1.4+i*.18;tube(g,'#729b4c',a,.25+h/2,b,.055,h);for(const y of [.7,1.2])ball(g,'#43864a',a+.15,y,b,.24,.065,.10).rotation.z=.4;}}
    else{tube(g,'#8c6945',x,.95,z,.12,1.45);ball(g,'#658e4c',x,1.85,z,.67,.45,.55);ball(g,'#8caf5a',x+.32,1.72,z,.42,.35,.42);}
  }
  function rock(g,x,z,s=.5){ball(g,'#97958d',x,.25+s*.28,z,s,s*.57,s*.70);}
  function flowers(g,x,z){for(let i=0;i<3;i++){const a=x+(i-1)*.18;tube(g,'#538343',a,.36,z,.026,.24);ball(g,['#f4bd52','#f18eaa','#fff1d6'][i],a,.50,z,.11);}}
  function eyes(g,dx,z){for(const k of [-1,1]){ball(g,'#302a27',k*dx,.075,z,.043);ball(g,'#fff',k*dx-.013,.091,z+.032,.015);}}
  function mammal(g,kind){
    const giraffe=kind==='giraffe',zebra=kind==='zebra',lion=kind==='lion',tiger=kind==='tiger',elephant=kind==='elephant';
    const fur=giraffe?'#efbc69':zebra?'#f3eee4':lion?'#dcaa59':tiger?'#e99b41':'#9ca9b4';
    const dark=giraffe?'#a76a32':zebra?'#383332':lion?'#81502e':tiger?'#3e3229':'#76828e';
    const leg=giraffe?1.15:elephant?.59:.52,by=leg+.34;
    ball(g,fur,0,by,0,.48,.42,.76);
    const legs=[];for(const x of [-.31,.31])for(const z of [-.46,.46]){
      const l=group(g,x,leg+.05,z);tube(l,fur,0,-leg/2,0,giraffe?.10:elephant?.19:.13,leg);ball(l,dark,0,-leg,0,giraffe?.13:.16,.08,.17);legs.push(l);
    }
    let hy=by+.43,hz=.66;
    if(giraffe){tube(g,fur,0,by+.64,.48,.18,1.42).rotation.x=.20;hy=by+1.42;hz=.65;
      for(let i=0;i<5;i++)for(const x of [-.16,.16])ball(g,dark,x,by+.15+i*.24,.5,.065,.09,.10);
      for(let i=0;i<6;i++)ball(g,dark,i%2?-.43:.43,by+((i%3)-1)*.18,(i%3-1)*.41,.065,.14,.17);
    }
    const head=group(g,0,hy,hz);
    if(lion){ball(head,dark,0,0,-.08,.52,.55,.40);for(let i=0;i<9;i++){const a=i*Math.PI*2/9;ball(head,'#986037',Math.cos(a)*.39,Math.sin(a)*.39,-.06,.18,.18,.22);}}
    ball(head,fur,0,0,.10,elephant?.43:.32,elephant?.39:.31,.35);
    let trunk;
    if(elephant){for(const k of [-1,1]){ball(head,'#8897a3',k*.43,.02,0,.29,.40,.12);ball(head,'#c6a5ad',k*.45,.02,.10,.20,.28,.05);}
      trunk=group(head,0,-.13,.40);for(let i=0;i<4;i++)ball(trunk,fur,0,-i*.15,i*.075,.12-i*.012,.17,.13);
    }else{
      for(const k of [-1,1]){ball(head,fur,k*.25,.25,.02,.12,.14,.09);ball(head,dark,k*.25,.25,.095,.065,.08,.025);}
      ball(head,lion||tiger?'#f8dfb2':giraffe?'#ead2a0':'#d6c8b9',0,-.12,.37,.22,.14,.17);ball(head,'#3c3029',0,-.08,.50,.08,.055,.045);
      if(giraffe)for(const k of [-1,1]){tube(head,fur,k*.13,.39,0,.045,.23);ball(head,dark,k*.13,.51,0,.066);}
    }
    eyes(head,elephant?.22:.17,elephant?.40:.40);
    if(zebra||tiger){for(let i=0;i<5;i++)for(const k of [-1,1])ball(g,dark,k*.43,by+.03,-.54+i*.26,.06,.26,.075).rotation.x=.24*(-1)**i;
      for(const k of [-1,1]){ball(head,dark,k*.24,.17,.19,.09,.045,.10);ball(head,dark,k*.26,-.035,.22,.04,.11,.10);}
      if(zebra)for(let i=0;i<5;i++)ball(g,dark,0,by+.35+i*.08,.36+i*.04,.09,.15,.10);
    }
    const tail=group(g,0,by,-.66);tube(tail,dark,0,-.10,-.17,.045,.42).rotation.x=.85;ball(tail,dark,0,-.24,-.35,.10,.14,.10);
    return {head,legs,tail,trunk};
  }
  function panda(g){
    const b='#343337',w='#f8f4e9';
    ball(g,w,0,.65,0,.52,.57,.48);
    for(const k of [-1,1]){ball(g,b,k*.35,.44,.16,.20,.36,.21).rotation.z=k*.27;ball(g,b,k*.28,.23,.40,.22,.19,.26);}
    const head=group(g,0,1.18,.15);ball(head,w,0,0,0,.46,.40,.40);
    for(const k of [-1,1]){ball(head,b,k*.30,.30,0,.17,.17,.12);ball(head,b,k*.18,.035,.33,.145,.19,.08).rotation.z=k*.30;ball(head,'#fff',k*.16,.075,.396,.045);ball(head,b,k*.16,.075,.427,.025);}
    ball(head,w,0,-.13,.34,.19,.13,.10);ball(head,b,0,-.09,.44,.075,.045,.04);
    tube(g,'#6f9b4c',.23,.64,.47,.045,.65).rotation.z=-.48;ball(g,'#579448',.37,.91,.47,.18,.055,.08);
    return {head,legs:[]};
  }
  function place(g,kind,x,z,scale,angle,range=.20){
    const mover=group(g,x,.25,z);mover.scale.setScalar(scale);mover.rotation.y=angle;const rig=kind==='panda'?panda(mover):mammal(mover,kind);
    animals.push({mover,rig,x,z,angle,range,phase:animals.length*1.9,kind});
  }
  const p=pen(-6.25,5.9,'🐼 판다 숲','대나무를 먹는 판다','#9dbd74');
  tree(p,-1.8,-1.75,true);tree(p,1.6,1.45,true);rock(p,-1.9,1.5,.46);cube(p,'#a78458',.65,.39,-1.45,2,.30,.82);
  place(p,'panda',-.85,.45,1,.20,0);place(p,'panda',.95,-.60,.74,2.3,0);flowers(p,1.8,-1.85);
  const s=pen(6.25,5.9,'🦒 초식동물 초원','기린 · 얼룩말','#c7bd78');
  tree(s,-1.75,-1.7);rock(s,1.8,-1.6,.49);flowers(s,-1.9,1.7);
  place(s,'giraffe',-.80,.15,.98,.35);place(s,'zebra',1.02,.45,.82,-.8);
  const e=pen(-6.25,-5.9,'🐘 코끼리 물가','물웅덩이와 바위','#a8bd81');
  const pool=part(e,cyl,'#79b8c8',-.75,.27,-1.10,1.42,.08,1.01);
  rock(e,-1.95,-1.25,.56);rock(e,.2,-1.9,.48);tree(e,1.75,-1.65);
  place(e,'elephant',.75,.52,1.03,-.5);place(e,'elephant',-.96,.75,.65,.95,.13);flowers(e,1.85,1.7);
  const f=pen(6.25,-5.9,'🦁 야생동물 사파리','사자 · 호랑이','#c5b483');
  rail(f,0,-2.5,0,2.5);rock(f,-1.77,-1.55,.70);tree(f,1.72,-1.75);rock(f,1.75,1.62,.37);
  place(f,'lion',-1.25,.25,.86,.2,.13);place(f,'tiger',1.25,.25,.85,-.4,.13);
  sign(root,'🌿 광장 동물원','산책하며 여섯 종을 만나 보세요',0,0,4.45);
  let time=0;
  return {pens,animals,tick(dt,p){time+=dt;if(Math.hypot(p.x,p.z)>48)return;
    for(const a of animals){const u=time*.65+a.phase,v=time*1.4+a.phase;
      a.mover.position.x=a.x+Math.sin(u)*a.range;a.mover.position.z=a.z+Math.cos(u)*a.range;
      a.mover.rotation.y=a.angle+Math.sin(u)*.28;
      a.rig.head.rotation.y=Math.sin(v*.65)*.19;a.rig.head.rotation.x=Math.sin(v)*.05;
      a.rig.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(v+(i===0||i===3?0:Math.PI))*.10);
      if(a.rig.tail)a.rig.tail.rotation.y=Math.sin(v*1.4)*.25;if(a.rig.trunk)a.rig.trunk.rotation.x=Math.sin(u*2)*.22;
    }
    pool.scale.y=.08+Math.sin(time*1.5)*.012;
  }};
}
