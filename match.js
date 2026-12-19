/* match.js — матч 7v7: лише ключові моменти твоєї позиції */
const MT={a:'⚔ АТАКА',d:'🛡 ОБОРОНА'};let paused=false;
function play(){const f=fix();paused=false;
app.innerHTML=`<div class=hud><b style="color:${col(S.club)}">${esc(CL[S.club].n.split(' ')[0])}</b><span id=sc>0:0</span><b style="color:${col(f.opp)}">${esc(CL[f.opp].n.split(' ')[0])}</b><span id=tm class=mut style="font-size:16px">0'</span><span><button class=sm onclick="pz()">⏸</button> <button class=sm onclick="skipM()">⏭</button></span></div>
<div id=cw><canvas id=cv></canvas></div><div class=ctl><div id=jb><i id=jk></i></div><div class=kh>WASD / стрілки — рух · Пробіл або X — удар · Z — пас · P — пауза · мишка по полю: ЛКМ — удар, ПКМ — пас</div><div class=bt><button id=bp>↗<small>ПАС</small></button><button id=bs>⚽<small>УДАР</small></button></div></div>`;
M=mk(f);fit();bind();nextMoment();let last=0;
const loop=ts=>{if(!M)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(!paused)upd(dt);draw();raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
function fit(){if(!M)return;const cw=$('#cw'),cv=$('#cv'),k=Math.min(cw.clientWidth/W,cw.clientHeight/H),d=window.devicePixelRatio||1;cv.style.width=W*k+'px';cv.style.height=H*k+'px';cv.width=W*k*d;cv.height=H*k*d;M.cv=cv;M.cx=cv.getContext('2d');M.k=k*d}
const pz=()=>{paused=!paused},skipM=()=>{if(M&&M.fz<=0)M.skip=1};

/* ---------- 7v7 формація ----------
   [role, baseX, homeY] — для home команди by = homeY, для away by = H - homeY
   (симетрично відносно центру поля) */
const FORM=[[ 'G',220,665],['D',130,560],['D',310,560],['M',100,440],['M',340,440],['F',160,330],['F',280,330]];
const SHIRT=[1,4,5,8,10,9,11];

function mk(f){
const team=(t,s)=>FORM.map((r,i)=>({
  team:t,role:r[0],bx:r[1],by:t?H-r[2]:r[2],
  hx:0,hy:0,x:0,y:0,vx:0,vy:0,face:t?1.57:-1.57,
  tcd:0,dash:0,dcd:0,u:0,spd:s,sht:s,pas:s,dri:s,sta:s,def:s,
  n:SHIRT[i],col:t?col(f.opp):col(S.club)
}));
const A=team(0,CL[S.club].s),B=team(1,CL[f.opp].s);
// індекси: G=0, D(l)=1, D(r)=2, M(l)=3, M(r)=4, F(l)=5, F(r)=6
const uIdx={G:0,D:1,M:3,F:5}[S.pos];
const u=A[uIdx];
u.u=1;Object.assign(u,S.st);u.n=7;u.col=KITS[S.kit];u.skin=SK[S.skin];
return{f,P:[...A,...B],
  ball:{x:W/2,y:H/2,vx:0,vy:0,o:null,lk:null,lt:0,pas:null,tgt:null,ap:0,at:0,last:null},
  sc:[0,0],mi:-1,N:CFG.len,min:0,mt:'a',mtm:0,fz:0,pend:0,skip:0,msg:'',
  ch:[[],[]],dt:0,u,
  st:{g:0,a:0,po:0,pa:0,tk:0,lo:0,sv:0,sh:0}}
}
const pickT=()=>Math.random()<{F:.85,M:.5,D:.2,G:.12}[S.pos]?'a':'d';

function bgGoals(g){const m=M,my=CL[S.club].s,op=CL[m.f.opp].s;let s='';
for(const t of[0,1]){const r=t?op/my:my/op;
  if(Math.random()<g*.0105*r*r){m.sc[t]++;s+=`\n⚽ ${m.min}' гол: ${t?CL[m.f.opp].n:CL[S.club].n}`}
}return s}

function nextMoment(){const m=M;m.mi++;
if(m.mi>=m.N){const p=m.min;m.min=90;bgGoals(90-p);return fin()}
const prev=m.min;m.min=cl(Math.round((m.mi+.5)*90/m.N+rnd(-2,2)),prev+1,89);
const bg=m.mi?bgGoals(m.min-prev):'';m.mt=pickT();m.mtm=0;m.skip=0;lay();
m.fz=bg?2.4:1.5;m.msg=`${prev<45&&m.min>=45?'Перерва · ':''}${m.min}' ${MT[m.mt]}${bg}`;
$('#sc').textContent=m.sc[0]+':'+m.sc[1];$('#tm').textContent=m.min+"'"}

function lay(){const m=M,t=m.mt,b=m.ball,g=S.pos=='G';
// розставляємо всіх по своїх зонах + зсув залежно від фази (атака/оборона)
for(const p of m.P){
  let dy=0;
  if(p.role!='G'){
    dy=t=='a'
      ?(p.team?-44:-69)                       // user атакує: свої вгору, чужі трохи вгору (назад)
      :(p.team?(g?138:75):({D:12,M:38,F:6})[p.role]); // user захищається: чужі вниз (в атаку), свої назад
  }
  p.hx=cl(p.bx+rnd(-25,25),35,W-35);
  p.hy=p.by+dy;
  p.x=p.hx;p.y=p.hy;p.vx=p.vy=0;p.face=p.team?1.57:-1.57;p.dash=0;p.dcd=0;p.tcd=0;
}
// ключовий гравець, що отримує мʼяч на старті моменту
let o;
if(t=='a'){
  if((S.pos=='F'||S.pos=='M')&&Math.random()<.6) o=m.u;
  else{const c=m.P.filter(p=>p.team==0&&p.role=='M'&&!p.u);o=c[ri(0,c.length-1)]}
}else{
  const c=m.P.filter(p=>p.team==1&&p.role==(g?'F':'M'));o=c[ri(0,c.length-1)]
}
o.x=cl(o.x,140,300);
o.y=t=='a'?400:(g?500:375);
o.face=t=='a'?-1.57:1.57;
Object.assign(b,{o,vx:0,vy:0,pas:null,tgt:null,lk:null,ap:0,last:o,x:o.x,y:o.y})}

function fin(){cancelAnimationFrame(raf);const m=M;M=null;snd('w');after(m.f,m.sc[0],m.sc[1],m.st,0)}

function mv(p,dx,dy,k){let s=78+p.spd*.62;
if(p.u)s*=(.9+S.morale/500)*(1-M.min/90*(1-p.sta/100)*.4);else s*=.93;
if(p.dash>0)s*=2.2;
if(M.ball.o===p)s*=.9+p.dri/1000;
const a=Math.min(1,M.dt*12);p.vx+=(dx*k*s-p.vx)*a;p.vy+=(dy*k*s-p.vy)*a}

function kick(p,ang,pw,pass,tg){const b=M.ball;b.o=null;
b.vx=Math.cos(ang)*pw;b.vy=Math.sin(ang)*pw;
b.x=p.x+Math.cos(ang)*(R+BR+1);b.y=p.y+Math.sin(ang)*(R+BR+1);
b.lk=p;b.lt=.3;b.last=p;b.pas=pass?p:null;b.tgt=tg||null;if(p.u)snd('k')}

function passTo(p,q,err){const dx=q.x+q.vx*.3-p.x,dy=q.y+q.vy*.3-p.y,d=Math.hypot(dx,dy);
kick(p,Math.atan2(dy,dx)+rnd(-1,1)*err,cl(d*1.25+80,150,430),1,q)}

const seg=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=cl(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1);
return Math.hypot(px-ax-t*dx,py-ay-t*dy)};

function bestMate(p){const dir=p.team?1:-1;let best=null,bs=-1e9;
for(const q of M.P){if(q.team!=p.team||q===p)continue;
  const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<50)continue;
  let s=(q.y-p.y)*dir+rnd(0,35)-(d>280?250:0)-(q.role=='G'?180:0);
  if(M.P.some(o=>o.team!=p.team&&seg(o.x,o.y,p.x,p.y,q.x,q.y)<22))s-=100;
  if(s>bs){bs=s;best=q}
}return best}

const shoot=(p,ang,err)=>kick(p,ang+rnd(-1,1)*err,280+p.sht*2.6,0);

function take(p){const m=M,b=m.ball;
if(b.pas){if(p.team==b.pas.team&&p!==b.pas){if(b.pas.u)m.st.po++;b.ap=b.pas.u?1:0;b.at=3}
  else if(p.team!=b.pas.team&&b.pas.u)m.st.lo++}
if(p.u)b.ap=0;
b.pas=b.tgt=null;b.o=p;b.last=p;b.vx=b.vy=0}

function ctl(p){const m=M,b=m.ball,jm=Math.hypot(joy.x,joy.y);
if(p.dash>0)mv(p,Math.cos(p.face),Math.sin(p.face),1);
else mv(p,jm?joy.x/jm:0,jm?joy.y/jm:0,Math.min(1,jm));
if(act){const a=act;act=null;
  if(b.o===p){const ang=jm>.25?Math.atan2(joy.y,joy.x):p.face;
    if(a=='s'){m.st.sh++;if(p.role=='G')kick(p,-1.57,360,0);else shoot(p,ang,(100-p.sht)/100*.35)}
    else{let q=null,bs=-1e9;
      for(const o of m.P){if(o.team!=0||o===p)continue;
        const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy);if(d<25)continue;
        const s=(dx*Math.cos(ang)+dy*Math.sin(ang))/d*100-d*.08;
        if(s>bs){bs=s;q=o}}
      m.st.pa++;
      if(q&&bs>20)passTo(p,q,(100-p.pas)/100*.25);else kick(p,ang,260,1)
    }
  }else if(a=='s'&&p.dcd<=0){p.dash=.28;p.dcd=.9}
}}

function ai(p){const m=M,b=m.ball,dir=p.team?1:-1,gy=p.team?H:0,og=H-gy,
dd=Math.hypot(b.x-p.x,b.y-p.y),dt=m.dt,opps=m.P.filter(o=>o.team!=p.team);
const cx=W/2;
const tw=(x,y,k=1)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);mv(p,d>3?dx/d:0,d>3?dy/d:0,d>3?k:0)};

if(b.o===p){p.ht=(p.ht||0)+dt;
  if(p.role=='G'){mv(p,0,0,0);if(p.ht>.8){const q=bestMate(p);if(q)passTo(p,q,.1)}return}
  const gd=Math.hypot(cx-p.x,gy-p.y);
  const blk=opps.find(o=>o.role!='G'&&Math.hypot(o.x-p.x,o.y-p.y)<38&&(o.y-p.y)*dir>0);
  // Атака: частіше б'ємо, довший радіус, раніше вирішуємось
  if(gd<220&&p.ht>.2&&(!blk||gd<130)&&Math.random()<dt*6){
    const ax=cx+rnd(-40,40);
    return shoot(p,Math.atan2(gy-p.y,ax-p.x),(100-p.sht)/100*.30);
  }
  if(p.ht>.4&&(blk&&Math.random()<dt*5||Math.random()<dt*.5)){
    const q=bestMate(p);if(q&&(q.y-p.y)*dir>-30)return passTo(p,q,(100-p.pas)/100*.25);
  }
  let tx=cx,ty=gy;
  if(blk){tx=p.x+(p.x>=blk.x?68:-68);ty=p.y+dir*35}
  tw(tx,ty);return;
}
p.ht=0;

if(p.role=='G'){
  const sh=(b.o&&b.o.team!=p.team)||(!b.o&&dd<190);
  if(!b.o&&dd<105&&Math.hypot(b.vx,b.vy)<200)tw(b.x,b.y);
  else tw(cl(cx+(b.x-cx)*.4,GL+6,GR-6),p.hy+dir*(sh&&dd<190?30:5));
  return;
}
if(b.tgt===p&&!b.o){tw(b.x,b.y);return}
if(m.ch[p.team].includes(p)){tw(b.x+b.vx*.2,b.y+b.vy*.2);return}
const mate=b.o&&b.o.team==p.team;

// без мʼяча й не в чейзі: півзахисники й захисники перекривають, форварди відкриваються
if(!mate&&p.role!='F'){
  let o=null,bd=1e9;
  for(const q of opps){if(q.role=='G')continue;
    const d=Math.hypot(q.x-p.x,q.y-p.y)+Math.abs(q.y-og)*.3;
    if(d<bd){bd=d;o=q}}
  if(o)return tw(o.x+(cx-o.x)*.2,o.y+(og-o.y)*.15,.9);
}
tw(cl(p.hx+(b.x-cx)*.25,25,W-25),
   cl(p.hy+(b.y-H/2)*.3+(mate?dir*88:0),20,H-20),.85)}

function goal(t){const m=M,b=m.ball,s=b.last;m.sc[t]++;
if(s&&s.u&&s.team==t)m.st.g++;
else if(t==0&&b.ap&&b.at>0&&s&&s.team==0)m.st.a++;
$('#sc').textContent=m.sc[0]+':'+m.sc[1];
m.msg=t==0?'ГОЛ! ⚽':'Гол пропущено';m.fz=2.2;m.pend=1;
snd('g');vib(t==0?[80,40,80]:[200])}

function upd(dt){const m=M,b=m.ball;m.dt=dt;
if(m.fz>0){m.fz-=dt;if(m.fz<=0&&m.pend){m.pend=0;nextMoment()}return}
m.mtm+=dt;b.lt-=dt;b.at-=dt;

// хто біжить за мʼячем (2-3 гравці на команду для 7v7)
m.ch=[[],[]];
for(const t of[0,1]){
  if(b.o&&b.o.team==t)continue;
  m.ch[t]=m.P.filter(p=>p.team==t&&!p.u&&p.role!='G')
    .sort((a,c)=>Math.hypot(b.x-a.x,b.y-a.y)-Math.hypot(b.x-c.x,b.y-c.y))
    .slice(0,b.o?3:2);
}

for(const p of m.P){p.tcd-=dt;p.dash-=dt;p.dcd-=dt;p.u?ctl(p):ai(p)}

for(const p of m.P){
  p.x=cl(p.x+p.vx*dt,R,W-R);
  p.y=cl(p.y+p.vy*dt,R,H-R);
  if(p.role=='G')p.y=p.team?cl(p.y,R,150):cl(p.y,H-150,H-R);
  if(Math.hypot(p.vx,p.vy)>12)p.face=Math.atan2(p.vy,p.vx);
}

// колізії гравців (14 тіл)
const np=m.P.length;
for(let i=0;i<np;i++)for(let j=i+1;j<np;j++){
  const a=m.P[i],c=m.P[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);
  if(d<2*R-2&&d>.1){const f=(2*R-2-d)/2/d;a.x-=dx*f;a.y-=dy*f;c.x+=dx*f;c.y+=dy*f}
}

// фізика мʼяча
if(b.o){const o=b.o;b.x=o.x+Math.cos(o.face)*(R+3);b.y=o.y+Math.sin(o.face)*(R+3);b.vx=o.vx;b.vy=o.vy}
else{b.x+=b.vx*dt;b.y+=b.vy*dt;const f=Math.pow(.35,dt);b.vx*=f;b.vy*=f}

// голи й борти
if(b.y<0||b.y>H){
  if(b.x>GL&&b.x<GR)return goal(b.y<0?0:1);
  if(!b.o){b.y=b.y<0?BR:H-BR;b.vy*=-.8}
}
if(!b.o){if(b.x<BR){b.x=BR;b.vx*=-.8}if(b.x>W-BR){b.x=W-BR;b.vx*=-.8}}
else b.x=cl(b.x,2,W-2);

// підбори мʼяча
for(const p of m.P){
  if(b.o===p)continue;
  if(Math.hypot(b.x-p.x,b.y-p.y)>=R+BR+3)continue;
  if(!b.o){
    if(b.lk===p&&b.lt>0)continue;
    const sp=Math.hypot(b.vx,b.vy);
    if(p.role=='G'&&sp>260){
      if(p.u)m.st.sv++;
      if(Math.random()<.35+p.def/220)take(p);
      else{b.vx*=-.5;b.vy*=-.5;b.vx+=rnd(-90,90);b.lk=p;b.lt=.4}
    }else if(sp<400)take(p);
  }else if(b.o.team!=p.team&&p.tcd<=0){
    // 🔥 ФІКС БАГА: якщо мʼяч тримає воротар (будь-якої команди) — відібрати НЕ можна
    if(b.o.role=='G')continue;
    const o=b.o;p.tcd=.7;
    if(Math.random()<.3+(p.def-o.dri)/220+(p.dash>0?.25:0)){
      if(p.u)m.st.tk++;if(o.u)m.st.lo++;o.tcd=.6;take(p)
    }
  }
}

// кінець ключового моменту (пропорційно до H)
let end=m.mtm>20||m.skip;
if(m.mtm>2&&b.o){
  if(m.mt=='a')end=end||(b.o.team==1&&b.y>H/2);   // user атакує: суперник заволодів на нашій половині
  else end=end||(b.o.team==0&&b.y<H/2);           // user захищається: ми заволоділи на їхній половині
}
if(end){m.fz=.9;m.pend=1;m.msg='';snd('w')}}

/* ---------- Рендер поля ---------- */
function draw(){const m=M,x=m.cx,b=m.ball;x.setTransform(m.k,0,0,m.k,0,0);

// 1) Діагональні смуги трави (преміум-вигляд)
const stripes=10,sw=W/stripes,slant=H*0.5;
for(let i=-3;i<stripes+1;i++){
  x.fillStyle=i%2?'#1d7a46':'#186b3e';
  x.beginPath();
  x.moveTo(i*sw,0);
  x.lineTo((i+1)*sw,0);
  x.lineTo((i+1)*sw+slant,H);
  x.lineTo(i*sw+slant,H);
  x.closePath();x.fill();
}

// 2) Вінєтка для глибини
const gv=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.78);
gv.addColorStop(0,'transparent');gv.addColorStop(1,'rgba(0,0,0,.45)');
x.fillStyle=gv;x.fillRect(0,0,W,H);

// 3) Розмітка поля
x.strokeStyle='#ffffffcc';x.lineWidth=2.5;
x.strokeRect(6,6,W-12,H-12);
// центральна лінія + коло + точка
x.beginPath();x.moveTo(6,H/2);x.lineTo(W-6,H/2);x.stroke();
x.beginPath();x.arc(W/2,H/2,50,0,7);x.stroke();
x.fillStyle='#ffffffcc';x.beginPath();x.arc(W/2,H/2,3,0,7);x.fill();
// штрафні майданчики
x.strokeRect(W/2-95,6,190,120);
x.strokeRect(W/2-95,H-126,190,120);
// воротарські
x.strokeRect(W/2-55,6,110,48);
x.strokeRect(W/2-55,H-54,110,48);
// штрафні дуги (півколо біля штрафного)
x.beginPath();x.arc(W/2,6+120,42,0,Math.PI);x.stroke();
x.beginPath();x.arc(W/2,H-126,42,Math.PI,Math.PI*2);x.stroke();
// кутові дуги
for(const [cx,cy,sa,ea] of [[6,6,0,Math.PI/2],[W-6,6,Math.PI/2,Math.PI],[6,H-6,-Math.PI/2,0],[W-6,H-6,Math.PI,Math.PI*1.5]]){
  x.beginPath();x.arc(cx,cy,12,sa,ea);x.stroke();
}

// 4) Ворота з сіткою і стійками
x.fillStyle='#0a1020';x.fillRect(GL,0,GR-GL,8);
x.fillStyle='#0a1020';x.fillRect(GL,H-8,GR-GL,8);
x.strokeStyle='#ffffff44';x.lineWidth=1;
for(let gx=GL+8;gx<GR;gx+=9){
  x.beginPath();x.moveTo(gx,1);x.lineTo(gx,7);x.stroke();
  x.beginPath();x.moveTo(gx,H-7);x.lineTo(gx,H-1);x.stroke();
}
x.strokeStyle='#ffffff88';
for(let gy=2;gy<8;gy+=2){
  x.beginPath();x.moveTo(GL,gy);x.lineTo(GR,gy);x.stroke();
  x.beginPath();x.moveTo(GL,H-gy);x.lineTo(GR,H-gy);x.stroke();
}
// стійки
x.fillStyle='#ffffff';
x.fillRect(GL-3,0,4,14);
x.fillRect(GR-1,0,4,14);
x.fillRect(GL-3,H-14,4,14);
x.fillRect(GR-1,H-14,4,14);

// 5) Гравці + мʼяч
x.textAlign='center';x.textBaseline='middle';x.font='bold 12px sans-serif';
for(const p of m.P){
  x.fillStyle='#0004';x.beginPath();x.ellipse(p.x+2,p.y+3,R,R*.8,0,0,7);x.fill();
  x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,R,0,7);x.fill();
  x.lineWidth=p.u?3:1.5;x.strokeStyle=p.u?'#fff':'#0008';x.stroke();
  x.fillStyle=p.u?p.skin:'#f2c9a0';
  x.beginPath();x.arc(p.x+Math.cos(p.face)*7.5,p.y+Math.sin(p.face)*7.5,3.6,0,7);x.fill();
  const wh=p.col=='#ffffff';
  x.fillStyle=wh?'#000':'#fff';x.lineWidth=2.5;x.strokeStyle=wh?'#fff':'#000a';
  x.strokeText(p.n,p.x,p.y+.5);x.fillText(p.n,p.x,p.y+.5);
}
// маркер над твоїм гравцем
const u=m.u;x.fillStyle='#ffe44d';
x.beginPath();x.moveTo(u.x,u.y-R-4);x.lineTo(u.x-6,u.y-R-14);x.lineTo(u.x+6,u.y-R-14);x.fill();

// мʼяч
x.fillStyle='#0005';x.beginPath();x.arc(b.x+1.5,b.y+2.5,BR,0,7);x.fill();
x.fillStyle='#fff';x.beginPath();x.arc(b.x,b.y,BR,0,7);x.fill();
x.strokeStyle='#000';x.lineWidth=1;x.stroke();

// 6) HUD-підказки на canvas
x.textAlign='left';x.fillStyle='#ffffffcc';x.font='bold 13px sans-serif';
x.fillText(MT[m.mt]+' · '+m.min+"'",10,18);
x.textAlign='center';

// 7) Оверлей (ГОЛ / моменти / пауза)
if(m.fz>0&&m.msg){
  const ls=m.msg.split('\n'),h=22+ls.length*32,y0=H/2-h/2;
  x.fillStyle='#000c';x.fillRect(0,y0,W,h);
  x.fillStyle='#2ee59d';
  ls.forEach((l,i)=>{x.font=i?'bold 18px sans-serif':'bold 30px sans-serif';
    x.fillText(l,W/2,y0+28+i*30)})
}
if(paused){x.fillStyle='#000a';x.fillRect(0,0,W,H);
  x.fillStyle='#fff';x.font='bold 36px sans-serif';x.fillText('ПАУЗА',W/2,H/2)}
}
