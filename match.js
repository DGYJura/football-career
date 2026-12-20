/* match.js — матч 7v7: лише ключові моменти твоєї позиції. Велике поле + камера */
const MT={a:'⚔ АТАКА',d:'🛡 ОБОРОНА'};let paused=false;
const SX=1.25; /* масштаб дистанцій під більше поле */
function play(){const f=fix();paused=false;act=null;
app.innerHTML=`<div class=hud><b style="color:${colN(tmMe(f).n)}">${esc(tmMe(f).n.split(' ')[0])}</b><span id=sc>0:0</span><b style="color:${colN(tmOp(f).n)}">${esc(tmOp(f).n.split(' ')[0])}</b><span id=tm class=mut style="font-size:16px">0'</span><span><button class=sm onclick="pz()">⏸</button> <button class=sm onclick="skipM()">⏭</button></span></div>
<div id=cw><canvas id=cv></canvas></div><div class=ctl><div id=jb><i id=jk></i></div><div class=kh>WASD / стрілки — рух · Пробіл або X — удар · Z — пас · P — пауза · мишка по полю: ЛКМ — удар, ПКМ — пас</div><div class=bt><button id=bp>↗<small>ПАС</small></button><button id=bs>⚽<small>УДАР</small></button></div></div>`;
M=mk(f);if(f.lu=='b'){M.t0=62;M.min=62;M.N=Math.max(2,Math.round(CFG.len/3));bgGoals(62)}
fit();bind();nextMoment();let last=0;
const loop=ts=>{if(!M)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(!paused)upd(dt);draw();raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
function fit(){if(!M)return;const cw=$('#cw'),cv=$('#cv'),k=Math.min(cw.clientWidth/W,cw.clientHeight/VH),d=window.devicePixelRatio||1;
cv.style.width=W*k+'px';cv.style.height=VH*k+'px';cv.width=W*k*d;cv.height=VH*k*d;M.cv=cv;M.cx=cv.getContext('2d');M.k=k*d;
/* статичне поле малюємо один раз у окремий canvas — це прибирає підвисання */
const sc=Math.min(M.k,2.2),bg=document.createElement('canvas');bg.width=Math.ceil(W*sc);bg.height=Math.ceil(H*sc);
const bx=bg.getContext('2d');bx.setTransform(sc,0,0,sc,0,0);drawField(bx);M.bg=bg}
const pz=()=>{paused=!paused;act=null},skipM=()=>{if(M&&M.fz<=0)M.skip=1};

/* ---------- 7v7 формація (частки поля) ---------- */
const FORM=[['G',.5,.95],['D',.295,.8],['D',.705,.8],['M',.227,.63],['M',.773,.63],['F',.364,.47],['F',.636,.47]];
const SHIRT=[1,4,5,8,10,9,11];

function mk(f){
const hA=hueOf(tmMe(f).n),hB=hueOf(tmOp(f).n);let dh=Math.abs(hA-hB);dh=Math.min(dh,360-dh);
const cA=colN(tmMe(f).n),cB=dh<40?'#ffffff':colN(tmOp(f).n);
const team=(t,s)=>FORM.map((r,i)=>({
  team:t,role:r[0],bx:r[1]*W,by:t?H-r[2]*H:r[2]*H,
  hx:0,hy:0,x:0,y:0,vx:0,vy:0,face:t?1.57:-1.57,
  tcd:0,dash:0,dcd:0,u:0,spd:s,sht:s,pas:s,dri:s,sta:s,def:s,ht:0,
  n:SHIRT[i],col:r[0]=='G'?(t?'#8be04e':'#ffb020'):(t?cB:cA)
}));
const A=team(0,tmMe(f).s),B=team(1,tmOp(f).s);
const uIdx={G:0,D:1,M:3,F:5}[S.pos];
const u=A[uIdx];
u.u=1;Object.assign(u,S.st);u.n=7;u.col=KITS[S.kit];u.skin=SK[S.skin];
return{f,P:[...A,...B],
  ball:{x:W/2,y:H/2,vx:0,vy:0,o:null,lk:null,lt:0,pas:null,tgt:null,ap:0,at:0,last:null,safe:0},
  sc:[0,0],mi:-1,N:CFG.len,min:0,t0:0,mt:'a',mtm:0,fz:0,ban:0,pend:0,skip:0,rt:0,lost:0,cam:0,msg:'',
  ch:[[],[]],dt:0,u,
  st:{g:0,a:0,po:0,pa:0,tk:0,lo:0,sv:0,sh:0}}
}
const pickT=()=>Math.random()<{F:.85,M:.5,D:.2,G:.12}[S.pos]?'a':'d';

function bgGoals(g){const m=M,my=tmMe(m.f).s,op=tmOp(m.f).s;let s='';
for(const t of[0,1]){const r=t?op/my:my/op;
  if(Math.random()<g*.0105*r*r){m.sc[t]++;s+=`\n⚽ ${m.min}' гол: ${t?tmOp(m.f).n:tmMe(m.f).n}`}
}return s}

function nextMoment(){const m=M;m.mi++;
if(m.mi>=m.N){const p=m.min;m.min=90;bgGoals(90-p);return fin()}
const prev=m.min,t0=m.t0||0;m.min=cl(Math.round(t0+(m.mi+.5)*(90-t0)/m.N+rnd(-2,2)),prev+1,89);
const bg=m.mi?bgGoals(m.min-prev):'';m.mt=pickT();m.mtm=0;m.skip=0;m.lost=0;lay();
/* без фризу: гра йде одразу, плашка тільки інформує; суперник 1.6 с не відбирає м'яч */
m.fz=0;m.ban=bg?2.6:1.6;m.rt=m.mt=='d'?1.0:1.6;
m.msg=`${m.mi==0&&t0?'🔄 Ти на полі · ':''}${prev<45&&m.min>=45?'Перерва · ':''}${m.min}' ${MT[m.mt]}${bg}`;
$('#sc').textContent=m.sc[0]+':'+m.sc[1];$('#tm').textContent=m.min+"'"}

function lay(){const m=M,t=m.mt,b=m.ball,g=S.pos=='G';
for(const p of m.P){
  let dy=0;
  if(p.role!='G'){
    dy=(t=='a'
      ?(p.team?-44:-69)
      :(p.team?(g?138:75):({D:12,M:38,F:6})[p.role]))*SC;
  }
  p.hx=cl(p.bx+rnd(-25,25),35,W-35);
  p.hy=p.by+dy;
  p.x=p.hx;p.y=p.hy;p.vx=p.vy=0;p.face=p.team?1.57:-1.57;
  p.dash=0;p.dcd=0;p.tcd=0;p.ht=0;
}
let o;
if(t=='a'){
  if((S.pos=='F'||S.pos=='M')&&Math.random()<.6)o=m.u;
  else{const c=m.P.filter(p=>p.team==0&&p.role=='M'&&!p.u);o=c[ri(0,c.length-1)]}
}else{
  const c=m.P.filter(p=>p.team==1&&p.role==(g?'F':'M'));o=c[ri(0,c.length-1)]
}
o.x=cl(o.x,W*.3,W*.7);
o.y=H*(t=='a'?.57:(g?.70:.54));
o.face=t=='a'?-1.57:1.57;
Object.assign(b,{o,vx:0,vy:0,pas:null,tgt:null,lk:null,lt:0,ap:0,at:0,last:o,x:o.x,y:o.y,safe:.8});
camUpd(0,1)}

/* камера: стежить за м'ячем, але гравець завжди в кадрі */
function camTarget(){const m=M,b=m.ball,u=m.u;let c=(b.y*.7+u.y*.3)-VH/2;
c=Math.max(c,u.y-VH+80);c=Math.min(c,u.y-80);
c=Math.max(c,b.y-VH+100);c=Math.min(c,b.y-100);
return cl(c,0,H-VH)}
function camUpd(dt,snap){const m=M,t=camTarget();m.cam=snap?t:m.cam+(t-m.cam)*Math.min(1,dt*6)}

function fin(){cancelAnimationFrame(raf);const m=M;M=null;act=null;snd('w');after(m.f,m.sc[0],m.sc[1],m.st,0)}

function mv(p,dx,dy,k){let s=(78+p.spd*.62)*1.12;
if(p.u)s*=(.9+S.morale/500)*(1-M.min/90*(1-p.sta/100)*.4);else s*=.93;
if(p.dash>0)s*=2.2;
if(M.ball.o===p)s*=.9+p.dri/1000;
const a=Math.min(1,M.dt*12);p.vx+=(dx*k*s-p.vx)*a;p.vy+=(dy*k*s-p.vy)*a}

function kick(p,ang,pw,pass,tg){const b=M.ball;b.o=null;
b.vx=Math.cos(ang)*pw;b.vy=Math.sin(ang)*pw;
b.x=p.x+Math.cos(ang)*(R+BR+1);b.y=p.y+Math.sin(ang)*(R+BR+1);
b.lk=p;b.lt=.3;b.last=p;b.pas=pass?p:null;b.tgt=tg||null;b.safe=0;b.sh=pass?0:1;if(p.u)snd('k')}

function passTo(p,q,err){const dx=q.x+q.vx*.3-p.x,dy=q.y+q.vy*.3-p.y,d=Math.hypot(dx,dy);
kick(p,Math.atan2(dy,dx)+rnd(-1,1)*err,cl(d*1.25+80,150,560),1,q)}

const seg=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=cl(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1);
return Math.hypot(px-ax-t*dx,py-ay-t*dy)};

function bestMate(p){const dir=p.team?1:-1;let best=null,bs=-1e9;
for(const q of M.P){if(q.team!=p.team||q===p)continue;
  const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<50)continue;
  let s=(q.y-p.y)*dir+rnd(0,35)-(d>280*SX?250:0)-(q.role=='G'?180:0);
  if(M.P.some(o=>o.team!=p.team&&seg(o.x,o.y,p.x,p.y,q.x,q.y)<22))s-=100;
  if(s>bs){bs=s;best=q}
}return best}

const shoot=(p,ang,err)=>kick(p,ang+rnd(-1,1)*err,420+p.sht*3,0);

function take(p){const m=M,b=m.ball;
if(b.pas){if(p.team==b.pas.team&&p!==b.pas){if(b.pas.u)m.st.po++;b.ap=b.pas.u?1:0;b.at=3}
  else if(p.team!=b.pas.team&&b.pas.u)m.st.lo++}
if(p.u)b.ap=0;
/* захист після ловлі воротарем / отримання пасу — мяч не можна відібрати кілька секунд */
b.safe=p.role=='G'?2.2:(p.team==0&&b.pas&&p.team==b.pas.team?.7:0);
b.pas=b.tgt=null;b.sh=0;b.o=p;b.last=p;b.vx=b.vy=0;p.ht=0}

/* пас гравця: за напрямком джойстика, а якщо напрямку нема — найкращому вільному партнеру */
function userPass(p,aim){const m=M;let q=null,bs=-1e9;
if(aim!=null){
  for(const o of m.P){if(o.team!=0||o===p)continue;
    const dx=o.x-p.x,dy=o.y-p.y,d=Math.hypot(dx,dy);if(d<25)continue;
    const cs=(dx*Math.cos(aim)+dy*Math.sin(aim))/d;if(cs<.5)continue;
    let s=cs*100-d*.05-(o.role=='G'?30:0);
    if(m.P.some(e=>e.team==1&&seg(e.x,e.y,p.x,p.y,o.x,o.y)<20))s-=35;
    if(s>bs){bs=s;q=o}}
}
if(!q)q=bestMate(p);
m.st.pa++;
const err=(100-p.pas)/100*.12;
if(q)passTo(p,q,err);else kick(p,aim!=null?aim:-1.57,300,1)}

function ctl(p){const m=M,b=m.ball,jm=Math.hypot(joy.x,joy.y);
if(p.dash>0)mv(p,Math.cos(p.face),Math.sin(p.face),1);
else mv(p,jm?joy.x/jm:0,jm?joy.y/jm:0,Math.min(1,jm));
/* воротар з м'ячем: якщо довго тримає — сам віддає пас */
if(b.o===p&&p.role=='G'){p.ht+=m.dt;if(p.ht>6&&!act)act='p'}else if(p.role=='G')p.ht=0;
if(act){const a=act;act=null;
  if(b.o===p){const aim=jm>.25?Math.atan2(joy.y,joy.x):null;
    if(a=='s'){m.st.sh++;
      if(p.role=='G')kick(p,aim!=null&&Math.sin(aim)<-.2?aim:-1.57,440,0);
      else shoot(p,aim!=null?aim:Math.atan2(0-p.y,W/2-p.x),(100-p.sht)/100*.35)}
    else userPass(p,aim)
  }else if(a=='s'&&p.dcd<=0){p.dash=.28;p.dcd=.9}
}}

function ai(p){const m=M,b=m.ball,dir=p.team?1:-1,gy=p.team?H:0,og=H-gy,
dd=Math.hypot(b.x-p.x,b.y-p.y),dt=m.dt;
const opps=m.P.filter(o=>o.team!=p.team);
const cx=W/2;
const tw=(x,y,k=1)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);mv(p,d>3?dx/d:0,d>3?dy/d:0,d>3?k:0)};

if(b.o===p){p.ht=(p.ht||0)+dt;
  if(p.role=='G'){mv(p,0,0,0);if(p.ht>.8){const q=bestMate(p);if(q)passTo(p,q,.1)}return}
  const gd=Math.hypot(cx-p.x,gy-p.y);
  const blk=opps.find(o=>o.role!='G'&&Math.hypot(o.x-p.x,o.y-p.y)<38&&(o.y-p.y)*dir>0);
  if(m.rt<=0&&gd<220*SX&&p.ht>.2&&(!blk||gd<130*SX)&&Math.random()<dt*6){
    const gk=opps.find(o=>o.role=='G');
    /* б'ють у кути, подалі від воротаря (а не в центр) */
    const ax=gk&&Math.random()<(p.team?.5:.8)?cx+(gk.x<cx?1:-1)*rnd(24,42):cx+rnd(-40,40);
    return shoot(p,Math.atan2(gy-p.y,ax-p.x),(100-p.sht)/100*.30);
  }
  if(m.rt<=0&&p.ht>.4&&(blk&&Math.random()<dt*5||Math.random()<dt*.5)){
    const q=bestMate(p);if(q&&(q.y-p.y)*dir>-30)return passTo(p,q,(100-p.pas)/100*.25);
  }
  let tx=cx,ty=gy;
  if(blk){tx=p.x+(p.x>=blk.x?68:-68);ty=p.y+dir*35}
  tw(tx,ty);return;
}
p.ht=0;

if(p.role=='G'){
  const sh=(b.o&&b.o.team!=p.team)||(!b.o&&dd<230);
  if(!b.o&&dd<125&&Math.hypot(b.vx,b.vy)<200)tw(b.x,b.y);
  else tw(cl(cx+(b.x-cx)*.4,GL+6,GR-6),p.hy+dir*(sh&&dd<230?36:5));
  return;
}
/* мяч у воротаря або під захистом — суперники не тиснуть, відходять на позиції */
if(b.o&&b.o.team!=p.team&&(b.o.role=='G'||b.safe>0)){tw(p.hx,p.hy,.8);return}
if(b.tgt===p&&!b.o){tw(b.x,b.y);return}
if(m.ch[p.team].includes(p)){tw(b.x+b.vx*.2,b.y+b.vy*.2);return}
const mate=b.o&&b.o.team==p.team;

if(!mate&&p.role!='F'){
  let o=null,bd=1e9;
  for(const q of opps){if(q.role=='G'||q===b.o)continue;
    const d=Math.hypot(q.x-p.x,q.y-p.y)+Math.abs(q.y-og)*.3;
    if(d<bd){bd=d;o=q}}
  if(o)return tw(o.x+(cx-o.x)*.2,o.y+(og-o.y)*.15,.9);
}
if(mate){ /* партнери відкриваються: ширина + хід уперед, щоб було кому віддати пас */
  const side=p.hx<cx?-1:1;
  tw(cl(p.hx+side*40+(b.x-cx)*.15,40,W-40),cl(p.hy+(b.y-H/2)*.3+dir*125,25,H-25),.9);return}
tw(cl(p.hx+(b.x-cx)*.25,25,W-25),
   cl(p.hy+(b.y-H/2)*.3,25,H-25),.85)}

function goal(t){const m=M,b=m.ball,s=b.last;m.sc[t]++;
if(s&&s.u&&s.team==t)m.st.g++;
else if(t==0&&b.ap&&b.at>0&&s&&s.team==0)m.st.a++;
$('#sc').textContent=m.sc[0]+':'+m.sc[1];
m.msg=t==0?'ГОЛ! ⚽':'Гол пропущено';m.fz=2;m.ban=0;m.pend=1;
snd('g');vib(t==0?[80,40,80]:[200])}

function upd(dt){const m=M,b=m.ball;m.dt=dt;
camUpd(dt,0);
if(m.fz>0){act=null;m.fz-=dt;if(m.fz<=0&&m.pend){m.pend=0;nextMoment()}return}
if(m.rt>0)m.rt-=dt;
if(m.ban>0)m.ban-=dt;
m.mtm+=dt;b.lt-=dt;b.at-=dt;if(b.safe>0)b.safe-=dt;

m.ch=[[],[]];
for(const t of[0,1]){
  if(b.o&&b.o.team==t)continue;
  /* на гравця тисне лише один суперник, а не юрба */
  m.ch[t]=m.P.filter(p=>p.team==t&&!p.u&&p.role!='G')
    .sort((a,c)=>Math.hypot(b.x-a.x,b.y-a.y)-Math.hypot(b.x-c.x,b.y-c.y))
    .slice(0,b.o?(b.o.u||(m.mt=='d'&&b.o.team==1)?1:2):2);
}

for(const p of m.P){p.tcd-=dt;p.dash-=dt;p.dcd-=dt;p.u?ctl(p):ai(p)}

for(const p of m.P){
  p.x=cl(p.x+p.vx*dt,R,W-R);
  p.y=cl(p.y+p.vy*dt,R,H-R);
  if(p.role=='G')p.y=p.team?cl(p.y,R,GKR):cl(p.y,H-GKR,H-R);
  if(Math.hypot(p.vx,p.vy)>12)p.face=Math.atan2(p.vy,p.vx);
}

const np=m.P.length;
for(let i=0;i<np;i++)for(let j=i+1;j<np;j++){
  const a=m.P[i],c=m.P[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);
  if(d<2*R-2&&d>.1){const f=(2*R-2-d)/2/d;a.x-=dx*f;a.y-=dy*f;c.x+=dx*f;c.y+=dy*f}
}

if(b.o){const o=b.o;b.x=o.x+Math.cos(o.face)*(R+3);b.y=o.y+Math.sin(o.face)*(R+3);b.vx=o.vx;b.vy=o.vy}
else{b.x+=b.vx*dt;b.y+=b.vy*dt;const f=Math.pow(b.sh?.6:.35,dt);b.vx*=f;b.vy*=f}

/* гол тільки від удару: з м'ячем у ногах за лінію ворота не зайти */
if(b.y<0||b.y>H){
  if(b.o)b.y=cl(b.y,BR,H-BR);
  else if(b.x>GL&&b.x<GR)return goal(b.y<0?0:1);
  else{b.y=b.y<0?BR:H-BR;b.vy*=-.8}
}
if(!b.o){if(b.x<BR){b.x=BR;b.vx*=-.8}if(b.x>W-BR){b.x=W-BR;b.vx*=-.8}}
else b.x=cl(b.x,BR,W-BR);

for(const p of m.P){
  if(b.o===p)continue;
  const rr=R+BR+(p===b.tgt?10:3);
  if(Math.hypot(b.x-p.x,b.y-p.y)>=rr)continue;
  if(!b.o){
    if(b.lk===p&&b.lt>0)continue;
    const sp=Math.hypot(b.vx,b.vy);
    const own=b.last&&b.last.team==p.team;
    /* удар не перехоплюють свої ж гравці на лінії вогню (пас — можна) */
    if(own&&!b.pas&&p.role!='G'&&sp>120&&p!==b.tgt)continue;
    if(p.role=='G'&&sp>150&&!own){
      if(p.u)m.st.sv++;
      const sv=p.u?.35+p.def/220:.22+p.def/300,rl=Math.random();
      if(rl<sv)take(p);                                  /* впіймав */
      else if(p.u||rl<sv+.32){b.vx*=-.5;b.vy*=-.5;b.vx+=rnd(-90,90);b.lk=p;b.lt=.4}  /* відбив */
      else{b.lk=p;b.lt=.5}                               /* воротар ШІ програв дуель — м'яч летить у ворота */
    }else if(sp<250||(p.role=='G'&&own))take(p);
    else if(p.role!='G'&&!own&&p.tcd<=0){ /* швидкий удар: захисник лише іноді блокує */
      p.tcd=.5;if(Math.random()<.2){const an=Math.atan2(b.vy,b.vx)+rnd(-1,1);b.vx=Math.cos(an)*sp*.45;b.vy=Math.sin(an)*sp*.45;b.lk=p;b.lt=.2;b.sh=0;b.last=p}}
  }else if(b.o.team!=p.team&&p.tcd<=0){
    if(b.o.role=='G'||b.safe>0)continue;
    if(!p.u&&m.rt>0)continue;
    const o=b.o;p.tcd=1.0;
    /* в обороні наші АІ-захисники відбирають рідше — щоб на воротаря справді йшли атаки */
    const bias=(m.mt=='d'&&p.team==0&&!p.u)?.12:0;
    const ch=cl(.2-bias+(p.def-o.dri)/(o.u?420:260)+(p.dash>0?.2:0),.05,.5);
    if(Math.random()<ch){
      if(p.u)m.st.tk++;if(o.u)m.st.lo++;o.tcd=.6;take(p)
    }
  }
}

/* кінець моменту: тайм-аут, пропуск, або суперник/ми довго тримаємо м'яч у «чужій» фазі */
let end=m.mtm>25||m.skip;
if(m.mtm>(m.mt=='d'?5:3)){
  const lost=b.o&&(m.mt=='a'?b.o.team==1:b.o.team==0);
  if(lost)m.lost+=dt;else if(b.o)m.lost=0;
  if(m.lost>((b.o&&b.o.role=='G')?3.5:(m.mt=='d'?4.5:3)))end=true;
}
if(end){m.fz=.8;m.pend=1;m.ban=0;m.msg=m.mt=='a'?'Атаку завершено':'Небезпеку відбито';snd('w')}}

/* ---------- Рендер поля ---------- */
function drawField(x){
const bands=18,bh=H/bands;
for(let i=0;i<bands;i++){x.fillStyle=i%2?'#1d7a46':'#176a3c';x.fillRect(0,i*bh,W,bh+1)}
const gv=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.75);
gv.addColorStop(0,'transparent');gv.addColorStop(1,'rgba(0,0,0,.35)');
x.fillStyle=gv;x.fillRect(0,0,W,H);

x.strokeStyle='#ffffffcc';x.lineWidth=2.5;
x.strokeRect(6,6,W-12,H-12);
x.beginPath();x.moveTo(6,H/2);x.lineTo(W-6,H/2);x.stroke();
x.beginPath();x.arc(W/2,H/2,62,0,7);x.stroke();
x.fillStyle='#ffffffcc';x.beginPath();x.arc(W/2,H/2,3,0,7);x.fill();
const bw=115,bhh=150,sw=65,sh=56;
x.strokeRect(W/2-bw,6,bw*2,bhh);
x.strokeRect(W/2-bw,H-6-bhh,bw*2,bhh);
x.strokeRect(W/2-sw,6,sw*2,sh);
x.strokeRect(W/2-sw,H-6-sh,sw*2,sh);
x.beginPath();x.arc(W/2,6+105,3,0,7);x.fill();
x.beginPath();x.arc(W/2,H-6-105,3,0,7);x.fill();
x.beginPath();x.arc(W/2,6+bhh,48,.2*Math.PI,.8*Math.PI);x.stroke();
x.beginPath();x.arc(W/2,H-6-bhh,48,1.2*Math.PI,1.8*Math.PI);x.stroke();
for(const [cx,cy,sa,ea] of [[6,6,0,Math.PI/2],[W-6,6,Math.PI/2,Math.PI],[6,H-6,-Math.PI/2,0],[W-6,H-6,Math.PI,Math.PI*1.5]]){
  x.beginPath();x.arc(cx,cy,12,sa,ea);x.stroke();
}
x.fillStyle='#0a1020';x.fillRect(GL,0,GR-GL,8);x.fillRect(GL,H-8,GR-GL,8);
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
x.fillStyle='#ffffff';
x.fillRect(GL-3,0,4,14);x.fillRect(GR-1,0,4,14);
x.fillRect(GL-3,H-14,4,14);x.fillRect(GR-1,H-14,4,14);
}

function draw(){const m=M,x=m.cx,b=m.ball;
x.setTransform(m.k,0,0,m.k,0,-m.cam*m.k);
x.drawImage(m.bg,0,0,W,H);

x.textAlign='center';x.textBaseline='middle';x.font='bold 12px sans-serif';
for(const p of m.P){
  if(p.y<m.cam-30||p.y>m.cam+VH+30)continue;
  x.fillStyle='#0004';x.beginPath();x.ellipse(p.x+2,p.y+3,R,R*.8,0,0,7);x.fill();
  x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,R,0,7);x.fill();
  x.lineWidth=p.u?3:1.5;x.strokeStyle=p.u?'#fff':'#0008';x.stroke();
  x.fillStyle=p.u?p.skin:'#f2c9a0';
  x.beginPath();x.arc(p.x+Math.cos(p.face)*7.5,p.y+Math.sin(p.face)*7.5,3.6,0,7);x.fill();
  const wh=p.col=='#ffffff';
  x.fillStyle=wh?'#000':'#fff';x.lineWidth=2.5;x.strokeStyle=wh?'#fff':'#000a';
  x.strokeText(p.n,p.x,p.y+.5);x.fillText(p.n,p.x,p.y+.5);
}
const u=m.u;x.fillStyle='#ffe44d';
x.beginPath();x.moveTo(u.x,u.y-R-4);x.lineTo(u.x-6,u.y-R-14);x.lineTo(u.x+6,u.y-R-14);x.fill();

x.fillStyle='#0005';x.beginPath();x.arc(b.x+1.5,b.y+2.5,BR,0,7);x.fill();
x.fillStyle='#fff';x.beginPath();x.arc(b.x,b.y,BR,0,7);x.fill();
x.strokeStyle='#000';x.lineWidth=1;x.stroke();

/* HUD — у координатах екрана */
x.setTransform(m.k,0,0,m.k,0,0);
x.textAlign='left';x.fillStyle='#ffffffcc';x.font='bold 13px sans-serif';
x.fillText(MT[m.mt]+' · '+m.min+"'",10,18);
x.textAlign='center';

if(m.fz>0&&m.msg){
  const ls=m.msg.split('\n'),h=22+ls.length*32,y0=VH/2-h/2;
  x.fillStyle='#000c';x.fillRect(0,y0,W,h);
  x.fillStyle='#2ee59d';
  ls.forEach((l,i)=>{x.font=i?'bold 18px sans-serif':'bold 30px sans-serif';
    x.fillText(l,W/2,y0+28+i*30)})
}else if(m.ban>0&&m.msg){
  const ls=m.msg.split('\n'),h=14+ls.length*24,y0=40;
  x.globalAlpha=Math.min(1,m.ban*2)*.85;
  x.fillStyle='#000a';x.fillRect(0,y0,W,h);
  x.fillStyle='#2ee59d';
  ls.forEach((l,i)=>{x.font=i?'bold 15px sans-serif':'bold 22px sans-serif';
    x.fillText(l,W/2,y0+20+i*24)});
  x.globalAlpha=1;
}
if(paused){x.fillStyle='#000a';x.fillRect(0,0,W,VH);
  x.fillStyle='#fff';x.font='bold 36px sans-serif';x.fillText('ПАУЗА',W/2,VH/2)}
}
