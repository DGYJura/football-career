/* career.js — кар'єра: меню, створення, сезони, ліга, трансфери, статистика, нагороди, магазин, турніри */

let lgView=-1,lbTab='tbl',lastTab=null;

function migrate(){
  if(!S)return;
  if(!S.items)S.items={gym:0,diet:0,agent:0,pr:0,home:0};
  if(!S.awards)S.awards=[];
  if(!S.cup)S.cup={alive:true,t:0,o:null};
  if(!S.ss)S.ss={a:0,g:0,s:0,r:0,sv:0};
  if(S.step==null)S.step=0;
  if(!S.offers)S.offers=[];
  if(S.nat===undefined)S.nat=null;
  if(S.trust==null)S.trust=60;
  if(!S.qual)S.qual={};
  if(!S.hall)S.hall=[];
  if(!S.tal)S.tal={};
  if(!S.atl)S.atl={};
  if(S.ban==null)S.ban=0;
  if(S.yc==null)S.yc=0;
  if(!S.rec)S.rec=LG.map(()=>({}));
  if(!S.run)S.run=LG.map(l=>l.t.map(()=>0));
  CL=LG[S.lg].t;S.club=Math.min(S.club,CL.length-1);
  /* нова економіка: зарплата не може бути вищою за формулу більш ніж на 10% */
  S.wage=Math.min(S.wage,Math.round(wageFor(CL[S.club].s)*1.1));
  /* кількість клубів у лігах змінилась — починаємо сезон заново */
  if(!S.lst||!S.tblAll||!S.schAll||!S.lr||LG.some((l,i)=>!S.tblAll[i]||S.tblAll[i].length!=l.t.length||!S.lst[i]||S.lst[i].length!=l.t.length))newSeason();
  else if(!S.T){tnSeason();mkSeq()}
  if(!S.goals)mkGoals();
}
const ovrOf=s=>{const t=S;S=s;const o=ovr();S=t;return o};
function menu(){if(S)save();S=null;lastTab=null;
const cards=[0,1,2].map(i=>{const s=loadSlot(i);
  if(!s)return `<div class=card><div class=mut>Слот ${i+1}</div><div style="margin:6px 0 10px">Порожньо</div><button class="btn b" style="margin:0" onclick="newC(${i})">Нова кар'єра</button></div>`;
  const cb=LG[s.lg].t[s.club]||LG[s.lg].t[0],nt=s.nat?NT[s.nat.c]:null;
  return `<div class=card><div class="row sp"><span class=mut>Слот ${i+1}</span><button class=sm onclick="delSlot(${i})">🗑</button></div><div style="margin:4px 0"><b>${esc(s.name)}</b> · ${POS[s.pos]} · ${s.age} р. · <span style="color:var(--g)">${ovrOf(s)}</span></div><div class=mut style="margin-bottom:10px">${LG[s.lg].f} ${esc(cb.n)} · сезон ${s.season}${s.retired?' · 🏁 завершив':''}${nt?` · ${nt.f} ${esc(nt.n)}`:''}</div><button class="btn g" style="margin:0" onclick="openSlot(${i})">Продовжити</button></div>`}).join('');
app.innerHTML=`<div class=scr><div style="font-size:48px;margin-top:8px">⚽</div><h1>Кар'єра гравця</h1><p class=mut>Три незалежні кар'єри. Від слабкого клубу до зірки ліги, єврокубків та чемпіонату світу.</p>${cards}<button class=btn onclick="cfgS()">⚙ Налаштування</button><div class=mut style="text-align:center;margin:6px 0 16px">Версія ${VER2}</div></div>`}
function openSlot(i){setSlot(i);S=load();if(!S)return menu();applyStr();migrate();CL=LG[S.lg].t;mkSeq();lgView=-1;tab='o';hub()}
function delSlot(i){const s=loadSlot(i);if(!confirm(`Видалити кар'єру «${s?s.name:''}» назавжди?`))return;try{localStorage.removeItem(KEYS[i])}catch(e){}if(i==SLOT)S=null;menu()}
function newC(i){setSlot(i);c={name:'',pos:'F',kit:0,skin:0,lg:0,club:starters(0)[0],nat:NT.findIndex(n=>n.id=='UA')};cr()}
function cr(){const old=document.querySelector('.scr'),sc=old?old.scrollTop:0;
app.innerHTML=`<div class=scr><h2>Створи гравця</h2><input placeholder="Ім'я гравця" maxlength=14 value="${esc(c.name)}" oninput="c.name=this.value">
<h3>Позиція</h3><div class=grid2>${Object.entries(POS).map(([k,v])=>`<button class="chip ${c.pos==k?'on':''}" onclick="c.pos='${k}';cr()">${PI[k]} ${v}</button>`).join('')}</div>
<h3>Колір форми</h3><div class=row>${KITS.map((k,i)=>`<i class="sw ${c.kit==i?'on':''}" style="background:${k}" onclick="c.kit=${i};cr()"></i>`).join('')}</div>
<h3>Колір шкіри</h3><div class=row>${SK.map((k,i)=>`<i class="sw ${c.skin==i?'on':''}" style="background:${k}" onclick="c.skin=${i};cr()"></i>`).join('')}</div>
<h3>Ліга</h3><div class=grid2>${LG.map((l,i)=>`<button class="chip ${c.lg==i?'on':''}" onclick="c.lg=${i};c.club=starters(${i})[0];cr()">${l.f} ${l.n}</button>`).join('')}</div><h3>Стартовий клуб</h3>${starters(c.lg).map(i=>`<button class="chip wide ${c.club==i?'on':''}" onclick="c.club=${i};cr()"><b style="color:${colN(LG[c.lg].t[i].n)}">●</b> ${LG[c.lg].t[i].n} <span class=mut>· сила ${LG[c.lg].t[i].s}</span></button>`).join('')}
<h3>Збірна</h3><select onchange="c.nat=+this.value"><option value=-1 ${c.nat<0?'selected':''}>Без збірної</option>${NT.map((n,i)=>`<option value=${i} ${c.nat==i?'selected':''}>${n.f} ${n.n} · сила ${n.s}</option>`).join('')}</select><p class=mut>Тебе можуть викликати в збірну, якщо рейтинг достатній: у сильних збірних конкуренція вища. Збірна грає кваліфікацію та фінальні турніри.</p>
<button class="btn g" style="margin-top:12px" onclick="start()">Почати кар'єру</button><button class=btn onclick="menu()">Назад</button></div>`;
const n=document.querySelector('.scr');if(n)n.scrollTop=sc}
function start(){const b={spd:40,sht:40,pas:40,dri:40,sta:42,def:40},a={F:{sht:12,spd:8,dri:6},M:{pas:12,dri:6,sta:8},D:{def:14,sta:6,spd:3},G:{def:18,pas:4}}[c.pos];for(const k in a)b[k]+=a[k];
S={name:c.name.trim()||'Гравець',pos:c.pos,kit:c.kit,skin:c.skin,st:b,tp:10,age:17,season:1,lg:c.lg,club:c.club,wage:0,yrs:2,money:0,morale:60,rep:5,tot:{a:0,g:0,s:0,r:0,t:0,b:0,h:0,sv:0},hist:[],awards:[],ev:-1,phase:'play',trust:60,items:{gym:0,diet:0,agent:0,pr:0,home:0},qual:{},hall:[],tal:{},atl:{},nat:c.nat>=0?{c:c.nat,from:1,caps:0,g:0,a:0,dec:{},opp:{},news:'',called:0,sc:{a:0,g:0,s:0}}:null};
applyStr();CL=LG[S.lg].t;S.wage=wageFor(CL[S.club].s);lgView=-1;newSeason();save();tab='o';hub()}

/* ---------- CAREER ---------- */
function roundsN(n){let a=[...Array(n).keys()].sort(()=>Math.random()-.5),R=[];for(let r=0;r<n-1;r++){R.push([...Array(n/2).keys()].map(i=>[a[i],a[n-1-i]]));a=[a[0],a[n-1],...a.slice(1,n-1)]}return R}
/* календар сезону: усі події розставлені за «часткою сезону»; турнірні етапи — рядки 'T:id:j' */
function mkSeq(){const N=CL.length-1,it=[],nt=S&&S.nat&&S.season>=S.nat.from;
  for(let i=0;i<N;i++)it.push([(i+.5)/N,i]);
  it.push([.25,'c0'],[.55,'c1'],[1,'c2']);
  if(nt&&!ntBusy())it.push([.3,'n0'],[.65,'n1'],[.85,'n2']);
  for(const T of Object.values((S&&S.T)||{}))T.fr.forEach((f,j)=>it.push([f,'T:'+T.id+':'+j]));
  SEQ=it.map((x,i)=>[x[0],i,x[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}
function initStats(){
  S.lst=LG.map(l=>l.t.map(()=>[[0,0,0],[0,0,0],[0,0,0],[0,0,0]]));
  S.tblAll=LG.map(l=>l.t.map(()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pt:0})));
  S.schAll=LG.map(l=>roundsN(l.t.length));
  S.lr=LG.map(()=>0);
  if(!S.run)S.run=LG.map(l=>l.t.map(()=>0));
  if(!S.rec)S.rec=LG.map(()=>({}));
}
function newSeason(){CL=LG[S.lg].t;initStats();tnSeason();mkSeq();S.cup={alive:true,t:0,o:null};S.step=0;S.ss={a:0,g:0,s:0,r:0,sv:0};S.phase='play';S.yc=0;const wasCap=S.cap;S.cap=S.trust>=85&&(S.ten||0)>=1;if(S.cap){S.capN=(S.capN||0)+1;if(!wasCap)S.evMsg='🎖 Тренер призначив тебе капітаном команди!'}S.lastAwards=null;S.offers=[];if(S.nat){S.nat.dec={};S.nat.opp={};S.nat.news='';S.nat.sc={a:0,g:0,s:0}}mkGoals()}
const TBL=()=>S.tblAll[S.lg],SCH=()=>S.schAll[S.lg];
function callScore(){const rr=S.ss.a?S.ss.r/S.ss.a:6.5;return ovr()+Math.min(S.rep,80)/8+(rr-6.5)*4}
function callChance(){if(!S.nat)return 0;const need=NT[S.nat.c].s*.85-4;return cl(.5+(callScore()-need)/14,.03,.97)}
function natCall(k){const N=S.nat;if(!N)return false;
  if(N.dec[k]==null){const ok=Math.random()<callChance();N.dec[k]=ok;
    N.news=ok?`📨 Тебе викликали в збірну (${NT[N.c].n})!`:'📭 Тренер збірної цього разу не викликав тебе.';
    if(ok){S.rep+=1;N.called=(N.called||0)+1}save()}
  return N.dec[k]}
function nxt(){while(S.step<SEQ.length){const s=SEQ[S.step];
  if(typeof s=='string'){
    if(s[0]=='T'){const [,id,j]=s.split(':'),T=S.T[id];
      if(!T){S.step++;continue}
      const u=tnUF(T,+j);
      if(!u||(T.nt&&!natCall(id+':'+j))){tnStage(T,+j,null);S.step++;continue}
      return s}
    if(s[0]=='c'&&!S.cup.alive){S.step++;continue}if(s[0]=='n'&&!natCall(+s[1])){S.step++;continue}}
  return s}return null}
function fix(){const f=fix0();if(f&&f.t!='n')f.lu=lineup();return f}
function fix0(){const s=nxt();if(s===null)return null;
if(typeof s=='string'&&s[0]=='T'){const [,id,j]=s.split(':'),T=S.T[id];return tnFixture(T,+j,tnUF(T,+j))}
if(typeof s=='string'&&s[0]=='n'){const k=+s[1],N=S.nat;let o=N.opp[k];if(o==null){const me=NT[N.c].s,pool=NT.map((t,i)=>i).filter(i=>i!=N.c&&Math.abs(NT[i].s-me)<=12);o=pool[ri(0,pool.length-1)];N.opp[k]=o}return{t:'n',r:k,opp:o,name:'Збірна · '+NATN[k]}}
if(typeof s=='string'){const r=+s[1];if(S.cup.o==null){let o;do{o=ri(0,CL.length-1)}while(o==S.club);S.cup.o=o}return{t:'c',r,opp:S.cup.o,name:['Чвертьфінал','Півфінал','Фінал'][r]+' Кубка'}}
const p=SCH()[s].find(q=>q.includes(S.club)),op=p[0]==S.club?p[1]:p[0],dby=op==rivalOf(S.lg,S.club)||S.club==rivalOf(S.lg,op);return{t:'l',r:s,opp:op,home:p[0]==S.club,derby:dby,name:'Ліга · тур '+(s+1)+(dby?' · 🔥 ДЕРБІ':'')}}
function applyR(li,a,b,x,y){const A=S.tblAll[li][a],B=S.tblAll[li][b];A.p++;B.p++;A.gf+=x;A.ga+=y;B.gf+=y;B.ga+=x;if(x>y){A.w++;B.l++;A.pt+=3}else if(x<y){B.w++;A.l++;B.pt+=3}else{A.d++;B.d++;A.pt++;B.pt++}recUp(li,a,b,x,y)}
function orderLi(li){return [...S.tblAll[li].keys()].sort((a,b)=>{const A=S.tblAll[li][a],B=S.tblAll[li][b];return B.pt-A.pt||(B.gf-B.ga)-(A.gf-A.ga)||B.gf-A.gf})}
const order=()=>orderLi(S.lg);

/* ---------- СТАТИСТИКА ГРАВЦІВ ЛІГ ---------- */
function distTo(li,ci,n,w,idx){for(let i=0;i<n;i++){const r=Math.random();let s=0,slot=0;for(let j=0;j<3;j++){s+=w[j];if(r<s){slot=j;break}}S.lst[li][ci][slot][idx]++}}
const distGoals=(li,ci,n)=>distTo(li,ci,n,[.45,.32,.23],0);
const distAssists=(li,ci,n)=>distTo(li,ci,n,[.22,.28,.5],1);
function addStats(li,ci,gf,ga,oppS,myS,opts){
  const u=opts||{};
  const ug=u.userClub?(u.ug||0):0,ua=u.userClub?(u.ua||0):0;
  distGoals(li,ci,Math.max(0,gf-ug));
  distAssists(li,ci,Math.max(0,Math.round(gf*.7)-ua));
  const userGK=u.userClub&&S.pos=='G';
  if(!userGK){
    const sv=ri(0,3)+(ga===0?ri(1,3):0)+(oppS>myS?1:0);
    S.lst[li][ci][3][2]+=sv;
  }
}
function simLeagueRound(li,r,skipClub){
  const sch=S.schAll[li],t=LG[li].t;
  for(const [a,b] of sch[r]){
    if(skipClub!=null&&(a==skipClub||b==skipClub))continue;
    const x=pois(1.3*Math.pow(t[a].s/t[b].s,1.5));
    const y=pois(1.3*Math.pow(t[b].s/t[a].s,1.5));
    applyR(li,a,b,x,y);
    addStats(li,a,x,y,t[b].s,t[a].s);
    addStats(li,b,y,x,t[a].s,t[b].s);
  }
}
/* інші ліги йдуть пропорційно до твоєї: у кого клубів більше — той закінчує пізніше */
function leagueRound(r,gf,ga,st){
  const li=S.lg,sch=S.schAll[li],t=LG[li].t;
  const pair=sch[r].find(q=>q.includes(S.club));
  const a=pair[0],b=pair[1],home=a==S.club,opp=home?b:a;
  if(home)applyR(li,a,b,gf,ga);else applyR(li,a,b,ga,gf);
  const myGf=home?gf:ga,myGa=home?ga:gf;
  addStats(li,S.club,myGf,myGa,t[opp].s,t[S.club].s,{userClub:true,ug:st.g,ua:st.a});
  addStats(li,opp,myGa,myGf,t[S.club].s,t[opp].s);
  simLeagueRound(li,r,S.club);S.lr[li]=r+1;
  const nu=sch.length;
  for(let l2=0;l2<LG.length;l2++)if(l2!=li){const n2=S.schAll[l2].length,tg=Math.min(n2,Math.round((r+1)/nu*n2));while(S.lr[l2]<tg){simLeagueRound(l2,S.lr[l2]);S.lr[l2]++}}
}
function finishLeagues(){for(let l=0;l<LG.length;l++)while(S.lr[l]<S.schAll[l].length){simLeagueRound(l,S.lr[l]);S.lr[l]++}}

function rate(s,gf,ga){let r=5.8+s.g*1.3+s.a*.9+s.tk*.25+s.po*.06-s.lo*.12+(gf>ga?.6:gf<ga?-.4:.1);if(S.pos=='G')r+=s.sv*.4+(ga==0?.7:-ga*.25);if(S.pos=='D')r+=ga==0?.5:-ga*.15;return +cl(r,1,10).toFixed(1)}
function after(f,gf,ga,st,sim,pen){
const w=gf>ga,d=gf==ga;let note='',adv=w;
const lu=f.t=='n'?'s':(f.lu||'s'),out=lu=='o';
const wasBan=out&&S.ban>0&&f.t!='n';let cardMsg='';
if(wasBan){S.ban--;cardMsg=S.ban>0?`⛔ Дискваліфікація: пропускаєш ще ${S.ban} матч(і).`:'⛔ Дискваліфікацію відбуто — у наступному матчі ти знову доступний.'}
let r=out?0:sim?+cl(5.6+rnd(-.8,1.4)+st.g+st.a*.7+.2*talLv('clutch'),3,9.5).toFixed(1):+cl(rate(st,gf,ga)+.2*talLv('clutch'),1,10).toFixed(1);
if(f.derby&&!out)r=+cl(r+(w?.5:gf<ga?-.5:0),1,10).toFixed(1);
if(f.comp&&f.j>=3&&d&&pen===undefined&&!sim)return pens(f,gf,ga,st,sim);
if(f.comp){tnRecord(f,gf,ga,pen);if(f.t=='n')natRes(gf,ga,st,r)}
else if(f.t=='c'){if(d){if(pen===undefined&&!sim)return pens(f,gf,ga,st,sim);adv=pen!==undefined?pen:Math.random()<.5;note=adv?'Перемога в серії пенальті!':'Поразка в серії пенальті.'}
if(adv){S.cup.t++;if(S.cup.t>=3){S.cup.alive=false;S.tot.t++;note+=' 🏆 Ти виграв Кубок!'}}else S.cup.alive=false;S.cup.o=null}
else if(f.t=='n')natRes(gf,ga,st,r);
else leagueRound(f.r,gf,ga,st);
if(f.t!='n'&&!out){
  const pf={G:.25,D:1.2,M:1,F:.6}[S.pos],py=cl((.04+.025*(st.tk||0))*pf,0,.4);
  if(Math.random()<py){
    if(Math.random()<.06){cardMsg='🟨🟥 Друга жовта — вилучення! Пропускаєш наступний матч.';cardRed(1)}
    else{cardMsg='🟨 Жовта картка.';S.yc=(S.yc||0)+1;S.ss.yc=(S.ss.yc||0)+1;S.tot.yc=(S.tot.yc||0)+1;
      if(S.yc>=5){S.yc=0;S.ban=(S.ban||0)+1;cardMsg+=" П'ята жовта за сезон — пропускаєш наступний матч."}}
  }else if(Math.random()<.004+.006*pf){const n=Math.random()<.25?2:1;cardMsg=`🟥 Пряма червона картка! Пропуск матчів: ${n}.`;cardRed(n)}
}
if(cardMsg)note+=(note?'<br>':'')+cardMsg;
if(f.derby&&!out)note+=(note?'<br>':'')+(w?'🔥 Перемога в дербі! Фанати у захваті (+репутація, +мораль).':gf<ga?'🔥 Поразка в дербі — фанати розчаровані.':'🔥 Дербі закінчилось унічию.');
const xp=out?2:Math.round(Math.max(3,r*1.6+st.g*2+st.a*1.5+(w?2:0))*(sim?.6:1)*(lu=='b'?.7:1)*(1+.15*itLv('gym')+.1*talLv('xpb')));
const dm0=out?(w?1:d?0:-1)-2+itLv('diet'):(w?4:d?0:-4)+(r>=8?3:r<5?-3:0)+itLv('diet');
let dm=(dm0<0?Math.round(dm0*(1-.25*talLv('cool'))):dm0)+(S.cap&&!out?2:0);
if(f.derby&&!out)dm=Math.round(dm*1.5)+(w?3:gf<ga?-3:0);
const inc0=f.t=='n'?Math.round(S.wage*.8):S.wage+Math.round(S.wage*.06*itLv('home'));
const inc=Math.round(inc0*(1+.06*itLv('sponsor')+(S.cap?.05:0)));
S.tp+=xp;S.morale=cl(S.morale+dm,0,100);S.money+=inc;S.rep+=(r>=8?2:r>=7?1:0)+(r>=7?itLv('pr'):0)+(f.t=='n'&&w?1:0)+(S.cap&&w&&!out&&f.t!='n'?1:0);S.evMsg='';
if(f.derby&&!out)S.rep=Math.max(0,S.rep+(w?2:gf<ga?-1:0));
const tr0=S.trust;if(f.t!='n'&&!wasBan)trustUpd(r,lu);
for(const o of (f.t=='n'||out?[]:[S.tot,S.ss])){o.a++;o.g+=st.g;o.s+=st.a;o.r+=r;o.sv=(o.sv||0)+(st.sv||0);if(ga==0)o.cs=(o.cs||0)+1}
S.tot.b=Math.max(S.tot.b||0,r);if(st.g>=3)S.tot.h=(S.tot.h||0)+1;S.step++;S.ev=-1;
L={ft:f.t,home:f.home,title:f.name,opp:f.opp,gf,ga,r,xp,dm,inc,st,note,sim,out,lu,tr:[Math.round(tr0),Math.round(S.trust)],mn:tmMe(f).n,on:tmOp(f).n,res:w?'Перемога':d?'Нічия':'Поразка'};
if(nxt()===null)closeSeason();else if(Math.random()<.4)S.ev=evPick();
save();post()}

function calcAwards(){
  let boot={v:-1,g:-1},ball={v:-1},gk={v:-1},young={v:-1};
  const push=(li,ci,name,g,a,sv,coef,role,isUser)=>{
    const club=LG[li].t[ci].n,bv=g*coef;
    if(bv>boot.v||(bv==boot.v&&g>boot.g))boot={v:bv,g,a,sv,role,name,club,li,ci,isUser};
    if(role!='G'){const pv=(g+0.8*a)*coef;if(pv>ball.v)ball={v:pv,g,a,sv,role,name,club,li,ci,isUser}}
    else{const kv=sv*coef;if(kv>gk.v)gk={v:kv,g,a,sv,role,name,club,li,ci,isUser}}
  };
  for(let li=0;li<LG.length;li++){
    const coef=LG_COEF[li];
    for(let ci=0;ci<LG[li].t.length;ci++)for(let slot=0;slot<4;slot++){
      const st=S.lst[li][ci][slot];
      push(li,ci,pname(li,ci,slot),st[0],st[1],st[2],coef,ROLE[slot],false);
      const pl=plr(li,ci,slot);
      if(pl.age<=21){const yv=ROLE[slot]=='G'?st[2]*coef*.25:(st[0]+.8*st[1])*coef;if(yv>young.v)young={v:yv,g:st[0],a:st[1],sv:st[2],role:ROLE[slot],name:pl.name,club:LG[li].t[ci].n,li,ci,isUser:false}}
    }
  }
  push(S.lg,S.club,S.name,S.ss.g,S.ss.s,S.ss.sv||0,LG_COEF[S.lg],S.pos,true);
  if(S.age<=21){const yv=S.pos=='G'?(S.ss.sv||0)*LG_COEF[S.lg]*.25:(S.ss.g+.8*S.ss.s)*LG_COEF[S.lg];if(yv>young.v)young={v:yv,g:S.ss.g,a:S.ss.s,sv:S.ss.sv||0,role:S.pos,name:S.name,club:CL[S.club].n,li:S.lg,ci:S.club,isUser:true}}
  /* найкращий бомбардир кожної ліги (без коефіцієнта) */
  const tops=LG.map((l,li)=>{let b=null;
    for(let ci=0;ci<l.t.length;ci++)for(let slot=0;slot<3;slot++){const g=S.lst[li][ci][slot][0];if(!b||g>b.g)b={name:pname(li,ci,slot),club:l.t[ci].n,g,li}}
    if(li==S.lg&&S.ss.g>=b.g&&S.ss.g>0)b={name:S.name,club:l.t[S.club].n,g:S.ss.g,li,isUser:true};
    return b});
  return {ball,boot,gk,tops,young};
}

function closeSeason(){finishLeagues();const o=order(),pos=o.indexOf(S.club)+1;if(pos==1)S.tot.t++;evalGoals();
S.hist.push({s:S.season,c:CL[S.club].n,pos,a:S.ss.a,g:S.ss.g,as:S.ss.s,r:S.ss.a?+(S.ss.r/S.ss.a).toFixed(1):0,o:ovr(),cup:S.cup.t,cap:S.cap?1:0});
const aw=calcAwards();S.lastAwards={season:S.season,...aw};S.awards.push(S.lastAwards);atlAdd();recSeason();
S.po=LG.map((l,i)=>orderLi(i));tnFinish();evolve();
S.age++;S.yrs--;
const decl=Math.random()>=.25*itLv('phys');
if(S.age>=31&&decl){S.st.spd=Math.max(30,S.st.spd-ri(1,2));S.st.sta=Math.max(30,S.st.sta-1)}
if(S.age>=33&&decl){S.st.dri=Math.max(30,S.st.dri-1);S.st.sht=Math.max(30,S.st.sht-1)}
S.rep+=2*itLv('brand');
if(S.age>=36&&decl){for(const k of ['spd','sta','dri','sht','pas'])S.st[k]=Math.max(30,S.st[k]-1)}
if(S.age<=22)S.tp+=15;
const e=ovr()+S.rep/8,pool=[];LG.forEach((l,li)=>l.t.forEach((t,ci)=>{if((li!=S.lg||ci!=S.club)&&t.s<=e+8&&t.s>=e-26)pool.push({l:li,c:ci,s:t.s})}));S.offers=pool.sort(()=>Math.random()-.5).slice(0,4).map(o=>({...o,w:wageFor(o.s),y:ri(2,4)}));
S.lp=pos;S.phase='window';if(S.age>=41)S.retired=true}
function sign(i){const o=S.offers[i];S.ten=0;S.lg=o.l;CL=LG[o.l].t;S.club=o.c;S.wage=o.w;S.yrs=o.y;S.morale=cl(S.morale+5,0,100);S.trust=cl(Math.round(targetTrust(o.s)-12),10,80);lgView=-1;nextS()}
function stay(){S.ten=(S.ten||0)+1;if(S.yrs<=0){S.yrs=3}S.wage=Math.max(S.wage,wageFor(CL[S.club].s));nextS()}
function nextS(){S.season++;newSeason();save();tab='o';hub()}
function pick(i){const op=EV[S.ev].o[i];if(S.money<evCost(op))return;let msg=op[2]||'',fx=[op[1]];
  if(op[1].g){const g=op[1].g,win=Math.random()<g.p;fx.push(win?g.w:g.l);msg=win?(g.mw||'Пощастило!'):(g.ml||'Не пощастило.')}
  for(const e of fx){S.morale=cl(S.morale+(e.m||0),0,100);S.rep=Math.max(0,S.rep+(e.r||0));S.tp=Math.max(0,S.tp+(e.tp||0));S.money=Math.max(0,S.money+(e.$||0));
    if(e.st){const k=ST[ri(0,ST.length-1)][0];S.st[k]=Math.min(99,S.st[k]+e.st)}}
  S.evMsg=msg;S.ev=-1;save();hub()}
function train(k){const cost=trCost(S.st[k]);if(S.tp>=cost&&S.st[k]<99){S.tp-=cost;S.st[k]++;save();hub()}}
function buyUp(k){const it=SHOP.find(x=>x.k==k),l=itLv(k);if(!it||l>=it.p.length||S.money<it.p[l])return;S.money-=it.p[l];S.items[k]=l+1;save();hub()}
function buyIt(k){const it=BUY.find(x=>x.k==k);if(!it||S.money<it.c)return;S.money-=it.c;
if(k=='spa')S.morale=cl(S.morale+15,0,100);
if(k=='coach')S.tp+=30;
if(k=='char'){S.rep+=3;S.morale=cl(S.morale+5,0,100)}
if(k=='camp'){S.tp+=60;S.morale=cl(S.morale+6,0,100)}
if(k=='lux'){S.morale=cl(S.morale+10,0,100);S.rep+=1}
if(k=='xpacad')S.tp+=120;
if(k=='yacht'){S.morale=cl(S.morale+20,0,100);S.rep+=3}
if(k=='jet'){S.morale=cl(S.morale+25,0,100);S.rep+=5}
save();hub()}
function simM(){const f=fix(),lu=f.lu||'s',my=tmMe(f).s*(.9+S.morale/500)+(ovr()-50)*.2,op=tmOp(f).s;
const gf=pois(1.3*Math.pow(my/op,1.6)),ga=pois(1.3*Math.pow(op/my,1.6)),st={g:0,a:0,po:lu=='o'?0:ri(2,8),tk:ri(0,3),lo:ri(1,5),sv:S.pos=='G'&&lu!='o'?(lu=='s'?ri(1,6):ri(0,2)):0,sh:0,pa:0};
const pg={F:.45,M:.22,D:.07,G:0}[S.pos]*(lu=='s'?1:lu=='b'?.4:0);for(let i=0;i<gf;i++){if(Math.random()<pg)st.g++;else if(Math.random()<pg*.8)st.a++}
after(f,gf,ga,st,lu=='o'?2:1)}

/* ---------- CAREER SCREENS ---------- */
function hub(){if(!S)return menu();const T={o:ov,t:tb,r:tr,s:sts,m:shp};
const old=document.querySelector('.scr'),sc=old&&lastTab===tab?old.scrollTop:0;
app.innerHTML=`<div class=scr>${T[tab]()}</div><nav>${[['o','🏠','Огляд'],['t','🏆','Ліга'],['r','💪','Тренінг'],['m','💶','Гроші'],['s','📊','Статистика']].map(a=>`<button class="${tab==a[0]?'on':''}" onclick="tab='${a[0]}';hub()">${a[1]}<small>${a[2]}</small></button>`).join('')}</nav>`;
lastTab=tab;const n=document.querySelector('.scr');if(n)n.scrollTop=sc}
function ov(){if(S.retired)return finalScr();if(S.phase=='window')return win();const f=fix(),pos=order().indexOf(S.club)+1;
return `<div class="row sp"><h2>${esc(S.name)}</h2><button class=sm onclick="menu()">☰ Меню</button></div>
<div class=card><div class=row><div class=av style="background:${KITS[S.kit]}"><i style="background:${SK[S.skin]}"></i></div><div style="flex:1"><b>${POS[S.pos]} · ${S.age} р.${S.cap?' · 🎖 Капітан':''}</b><div class=mut><b style="color:${col(S.club)}">●</b> ${CL[S.club].n} · ${LG[S.lg].f} ${pos} місце</div><div class=mut>Сезон ${S.season} · €${S.wage}k/матч · контракт ${S.yrs} р.</div></div><div class=ovr>${ovr()}</div></div>
<div class="mut" style="margin-top:10px">Мораль ${S.morale}</div><div class=bar><i style="width:${S.morale}%"></i></div><div class=mut style="margin-top:8px">Довіра тренера ${Math.round(S.trust)} · ${roleOf(S.trust).n}</div><div class=bar><i style="width:${S.trust}%;background:var(--b)"></i></div><div class=mut style="margin-top:8px">Репутація ${S.rep} · Гроші €${S.money}k · XP ${S.tp}</div><button class=sm style="margin-top:10px" onclick="sqScr(S.lg,S.club)">👥 Склад клубу</button></div>
${S.evMsg?`<div class=card>💬 ${S.evMsg}</div>`:''}${S.ev>=0?evC():fxC(f)}${natCard()}${seasonCard()}${goalsCard()}`}
function evC(){const e=EV[S.ev];return `<div class=card><b>Подія</b><p>${e.t}</p>${e.o.map((o,i)=>`<button class=btn ${S.money<evCost(o)?'disabled':''} onclick="pick(${i})">${o[0]}</button>`).join('')}</div>`}
function fxC(f){const o=tmOp(f),me=tmMe(f);return `<div class=card><div class=mut>${f.name}${f.t=='l'?(f.home?' · вдома':' · на виїзді'):''}</div><h2 style="margin:8px 0"><span style="color:${colN(me.n)}">●</span> ${me.n}<br><span style="color:${colN(o.n)}">●</span> ${o.n} <span class=mut>(сила ${o.s})</span></h2>
${luNote(f)}${f.derby?'<div class=mut style="margin-bottom:10px">🔥 Дербі: оцінка, мораль і репутація змінюються сильніше.</div>':''}${f.lu=='o'?'<button class="btn g" onclick="simM()">⏩ Далі</button>':`<button class="btn g" onclick="play()">${f.lu=='b'?'🔄 Вийти на заміну':'⚽ Грати матч'}</button><button class=btn onclick="simM()">⏩ Симуляція (менше XP)</button>`}</div>`}
function awardRow(title,a){
  if(!a||!a.name)return '';
  const stat=a.role=='G'?`${a.sv} сейвів`:`${a.g} голів${a.a?`, ${a.a} асистів`:''}`;
  return `<div style="padding:8px 0;border-bottom:1px solid #ffffff12"><div class=mut>${title}</div><b>${esc(a.name)}</b> <span class=mut>· ${esc(a.club)} · ${LG[a.li].f} ${LG[a.li].n}</span><div class=mut>${stat}${a.isUser?' · ⭐ це ти!':''}</div></div>`;
}
function topsCard(aw){
  if(!aw||!aw.tops)return '';
  return `<div class=card><b>⚽ Бомбардири ліг</b>${aw.tops.map(t=>t&&t.g>0?`<div class="row sp" style="padding:6px 0;border-bottom:1px solid #ffffff10"><span>${LG[t.li].f} ${esc(t.name)}${t.isUser?' ⭐':''}<br><small class=mut>${esc(t.club)}</small></span><b>${t.g}</b></div>`:'').join('')}</div>`;
}
function win(){const h=S.hist[S.hist.length-1],aw=S.lastAwards;
return `<h2>Сезон ${h.s} завершено</h2><div class=card>Ліга: <b>${h.pos} місце</b> · Кубок: ${h.cup} з 3 раундів<br>Ти: ${h.a} матчів, ${h.g} голів, ${h.as} передач · середня ${h.r}<br>Вік ${S.age} · рейтинг ${ovr()}${S.age>=31?'<br><span class=mut>Вік починає позначатись на швидкості</span>':''}</div>
${aw?`<div class=card><b>🏅 Нагороди сезону ${aw.season}</b>${awardRow('🥇 Золотий м\'яч',aw.ball)}${awardRow('👟 Золота бутса',aw.boot)}${awardRow('🧤 Найкращий воротар',aw.gk)}${awardRow('🌟 Найкращий молодий гравець',aw.young)}<div class=mut style="margin-top:8px">Голи й сейви множаться на коефіцієнт ліги: сильніша ліга — вищий коефіцієнт.</div></div>`:''}
${topsCard(aw)}${tnWinCard()}${goalsResCard()}
<h3>Трансферне вікно</h3>${S.offers.map((o,i)=>`<div class=card><b style="color:${colN(LG[o.l].t[o.c].n)}">●</b> <b>${LG[o.l].t[o.c].n}</b> <span class=mut>${LG[o.l].f} ${LG[o.l].n} · сила ${o.s}${o.s>CL[S.club].s?' ↑':''}</span><div class=mut>€${o.w}k/матч · ${o.y} р. · роль: ${roleOf(cl(Math.round(targetTrust(o.s)-12),10,80)).n}</div><button class="btn b" style="margin:8px 0 0" onclick="sign(${i})">Підписати контракт</button></div>`).join('')||'<p class=mut>Пропозицій немає. Підвищ рейтинг і репутацію.</p>'}
<div class=card><b>${CL[S.club].n}</b><div class=mut>${S.yrs>0?`Контракт ще ${S.yrs} р.`:'Контракт завершився'}</div><button class="btn g" style="margin:8px 0 0" onclick="stay()">${S.yrs>0?'Залишитись':'Продовжити на 3 роки'}</button></div>${retireCard()}`}

/* зони таблиці: [ЛЧ, ЛЄ, ЛК, вилітають] — так само, як кваліфікація в cups.js */
const ZN=[[1,1,1,2],[1,1,1,2],[3,2,1,3],[3,2,1,3],[2,2,1,2],[2,2,1,2]],ZC=['var(--g)','var(--b)','#ffb020','var(--r)'],ZT=['Ліга чемпіонів','Ліга Європи','Ліга конференцій','Зона вильоту'];
function zoneOf(li,k){const z=ZN[li],n=LG[li].t.length;if(k>=n-z[3])return 3;let a=0;for(let i=0;i<3;i++){a+=z[i];if(k<a)return i}return -1}
function standingsHTML(li){
  const o=orderLi(li),t=S.tblAll[li],tm=LG[li].t,rv=li==S.lg?rivalOf(li,S.club):-1;
  const rows=o.map((i,k)=>{const r=t[i],z=zoneOf(li,k);
    return `<tr class="${li==S.lg&&i==S.club?'me':''}"><td style="${z>=0?`box-shadow:inset 4px 0 0 ${ZC[z]};color:${ZC[z]};font-weight:700`:''}">${k+1}</td><td onclick="sqScr(${li},${i})" style="cursor:pointer"><b style="color:${colN(tm[i].n)}">●</b> ${esc(tm[i].n)}${i==rv?' 🔥':''}</td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf-r.ga}</td><td>${r.pt}</td></tr>`}).join('');
  const lg=[0,1,2,3].filter(z=>ZN[li][z]>0).map(z=>`<span style="margin-right:10px;white-space:nowrap"><b style="color:${ZC[z]}">●</b> ${ZT[z]}</span>`).join('');
  return `<div class=card><table><tr><th>#</th><th>Клуб</th><th>І</th><th>В</th><th>Н</th><th>П</th><th>±</th><th>О</th></tr>${rows}</table><div class=mut style="margin-top:10px;font-size:12px;line-height:1.9">${lg}${rv>=0?'<span>🔥 твій дербі-суперник</span>':''}</div></div>`;
}
function leadersHTML(li,cat){
  const idx={g:0,a:1,sv:2}[cat];let arr=[];
  for(let ci=0;ci<LG[li].t.length;ci++)for(let slot=0;slot<4;slot++){
    const val=S.lst[li][ci][slot][idx];
    if(val>0)arr.push({name:pname(li,ci,slot),club:LG[li].t[ci].n,ci,val,role:ROLE[slot]});
  }
  if(li==S.lg&&(cat!='sv'||S.pos=='G')){
    const uval=cat=='g'?S.ss.g:cat=='a'?S.ss.s:(S.ss.sv||0);
    arr.push({name:S.name,club:LG[li].t[S.club].n,ci:S.club,val:uval,role:S.pos,user:true});
  }
  arr=arr.filter(x=>x.val>0||x.user).sort((a,b)=>b.val-a.val||a.name.localeCompare(b.name)).slice(0,12);
  if(!arr.length)return '<div class=card><p class=mut>Ще немає статистики.</p></div>';
  const title={g:'Бомбардири',a:'Асистенти',sv:'Сейви'}[cat];
  return `<div class=card><b>${title} · ${LG[li].f} ${LG[li].n}</b>${arr.map((x,i)=>`<div class="row sp" style="padding:6px 0;border-bottom:1px solid #ffffff10"><span>${i+1}. <b style="color:${colN(x.club)}">●</b> ${esc(x.name)}${x.user?' <span class=mut>(ти)</span>':''}<br><small class=mut>${esc(x.club)}</small></span><b>${x.val}</b></div>`).join('')}</div>`;
}
function tb(){
  if(lgView<0)lgView=S.lg;
  const li=lgView;
  const sel=`<select style="margin-bottom:10px" onchange="lgView=+this.value;hub()">${LG.map((x,i)=>`<option value=${i} ${li==i?'selected':''}>${x.f} ${x.n}</option>`).join('')}<option value=99 ${li==99?'selected':''}>🌍 Турніри</option><option value=98 ${li==98?'selected':''}>🏅 Рейтинги</option></select>`;
  if(li==98)return sel+rkPage();
  if(li==99)return `<h2>🌍 Турніри</h2><div class=mut style="margin:-6px 0 6px">Єврокубки, кваліфікація й фінали збірних</div>${sel}${tnPage()}`;
  const l=LG[li];
  const tabs=`<div class=row style="gap:6px;margin-bottom:10px">${[['tbl','Таблиця'],['g','⚽ Голи'],['a','🅰 Асисти'],['sv','🧤 Сейви']].map(([k,n])=>`<button class="chip ${lbTab==k?'on':''}" style="flex:1;text-align:center;padding:8px 4px;font-size:13px" onclick="lbTab='${k}';hub()">${n}</button>`).join('')}</div>`;
  const body=lbTab=='tbl'?standingsHTML(li):leadersHTML(li,lbTab);
  const cup=li==S.lg?`<div class=card>🏆 Кубок: ${S.cup.alive?`раунд ${S.cup.t+1} з 3`:S.cup.t>=3?'виграно!':`вибув (перемог: ${S.cup.t})`}</div>`:'';
  return `<h2>${l.f} ${l.n}</h2><div class=mut style="margin:-6px 0 10px">${l.t.length} клубів · тур ${S.lr[li]} з ${S.schAll[li].length} · коефіцієнт ліги ×${LG_COEF[li]}</div>${sel}${tabs}${body}${cup}`;
}
function tr(){
  const stats=ST.map(([k,n,e])=>{const v=S.st[k],cost=trCost(v);return `<div class=tr><span>${e}</span><div><b>${n}</b> ${v}<div class=bar><i style="width:${v}%"></i></div></div><span></span><button ${S.tp<cost||v>=99?'disabled':''} onclick="train('${k}')">${v>=99?'MAX':`+1<br><small>${cost} XP</small>`}</button></div>`}).join('');
  const combos=COMBO.map(c=>{const ks=c.s.filter(q=>S.st[q]<99),cost=comboCost(c);return `<div class=card><div class="row sp"><div style="flex:1"><b>${c.e} ${c.n}</b><div class=mut>${c.d}</div></div><button class=sm ${!ks.length||S.tp<cost?'disabled':''} onclick="trainCombo('${c.k}')">${ks.length?cost+' XP':'MAX'}</button></div></div>`}).join('');
  const tals=TAL.map(it=>{const l=talLv(it.k),mx=it.p.length,pr=it.p[l];return `<div class=card><div class="row sp"><div style="flex:1"><b>${it.e} ${it.n}</b> <span class=mut>· рівень ${l}/${mx}</span><div class=mut>${it.d}</div></div><button class=sm ${l>=mx||S.tp<pr?'disabled':''} onclick="buyTal('${it.k}')">${l>=mx?'MAX':pr+' XP'}</button></div></div>`}).join('');
  return `<h2>Тренування</h2><p class=mut>XP: <b style="color:var(--g)">${S.tp}</b> · рейтинг ${ovr()}. Вартість росте разом із рівнем навички.</p>${stats}<h3>Комплексні тренування</h3><p class=mut>Піднімають одразу кілька навичок і коштують на 15% менше, ніж окремо.</p>${combos}<h3>Таланти · назавжди, за XP</h3>${tals}`}
function shp(){
  const up=SHOP.map(it=>{const l=itLv(it.k),mx=it.p.length,pr=it.p[l];
    return `<div class=card><div class="row sp"><div style="flex:1"><b>${it.e} ${it.n}</b> <span class=mut>· рівень ${l}/${mx}</span><div class=mut>${it.d}</div></div><button class=sm ${l>=mx||S.money<pr?'disabled':''} onclick="buyUp('${it.k}')">${l>=mx?'MAX':'€'+pr+'k'}</button></div></div>`}).join('');
  const once=BUY.map(it=>`<div class=card><div class="row sp"><div style="flex:1"><b>${it.e} ${it.n}</b><div class=mut>${it.d}</div></div><button class=sm ${S.money<it.c?'disabled':''} onclick="buyIt('${it.k}')">€${it.c}k</button></div></div>`).join('');
  return `<h2>Гроші</h2><div class=card><div class="row sp"><span>Баланс</span><b style="color:var(--g);font-size:22px">€${S.money}k</b></div><div class=mut>Зарплата €${S.wage}k за матч. Витрачай на розвиток і репутацію.</div></div><h3>Постійні покращення</h3>${up}<h3>Разові покупки</h3>${once}`;
}

/* ---------- СТАТИСТИКА (вкладки) ---------- */
let stTab='now';
function sts(){const t=S.tot;
const mine=(S.awards||[]).reduce((n,a)=>n+[a.ball,a.boot,a.gk,a.young].filter(x=>x&&x.isUser).length,0);
const tabs=`<div class=row style="gap:6px;margin-bottom:12px">${[['now','Сезон'],['car',"Кар'єра"],['hist','Історія'],['ach','Досягнення']].map(([k,n])=>`<button class="chip ${stTab==k?'on':''}" style="flex:1;text-align:center;padding:8px 2px;font-size:13px" onclick="stTab='${k}';hub()">${n}</button>`).join('')}</div>`;
let body='';
if(stTab=='now')body=seasonCard()+goalsCard();
else if(stTab=='car')body=`<div class=card><div class="row sp"><span>Матчі</span><b>${t.a}</b></div><div class="row sp"><span>Голи</span><b>${t.g}</b></div><div class="row sp"><span>Передачі</span><b>${t.s}</b></div><div class="row sp"><span>Сейви</span><b>${t.sv||0}</b></div><div class="row sp"><span>Середня оцінка</span><b>${t.a?(t.r/t.a).toFixed(2):'—'}</b></div><div class="row sp"><span>Трофеї</span><b>${t.t} 🏆</b></div><div class="row sp"><span>Особисті нагороди</span><b>${mine} 🏅</b></div><div class="row sp"><span>Виконано цілей</span><b>${t.gd||0} 🎯</b></div><div class="row sp"><span>Картки</span><b>🟨 ${t.yc||0} · 🟥 ${t.rc||0}</b></div><div class="row sp"><span>Сезонів капітаном</span><b>${S.capN||0} 🎖</b></div></div>${S.nat?`<h3>Збірна</h3><div class=card><div class="row sp"><span>${NT[S.nat.c].f} ${NT[S.nat.c].n}</span><b>сила ${NT[S.nat.c].s}</b></div><div class="row sp"><span>Матчі за збірну</span><b>${S.nat.caps}</b></div><div class="row sp"><span>Голи за збірну</span><b>${S.nat.g}</b></div><div class="row sp"><span>Асисти за збірну</span><b>${S.nat.a}</b></div><div class="row sp"><span>Викликів</span><b>${S.nat.called||0}</b></div><button class=sm style="margin-top:10px" onclick="ntSq(${S.nat.c})">👥 Склад збірної</button></div>`:''}`;
else if(stTab=='hist')body=`<button class="btn" onclick="tg('s')">📅 Сезони · ${S.hist.length} <span style="float:right">${acc.s?'▲':'▼'}</span></button>${acc.s?seasonsList():''}
<button class="btn" onclick="tg('a')">🏅 Нагороди · ${mine} особистих · ${(S.awards||[]).length} сезонів <span style="float:right">${acc.a?'▲':'▼'}</span></button>${acc.a?awardsList():''}
<button class="btn" onclick="tg('h')">🏆 Турніри · ЛЧ, ЛЄ, Євро, ЧС · ${(S.hall||[]).length} <span style="float:right">${acc.h?'▲':'▼'}</span></button>${acc.h?hallList():''}`;
else body=ach();
return `<h2>Статистика</h2>${tabs}${body}<button class=btn style="margin-top:12px" onclick="menu()">Головне меню</button>`}

/* ---------- ЕКРАН ПІСЛЯ МАТЧУ ---------- */
function post(){const s=L.st,pc=L.res=='Перемога'?'var(--g)':L.res=='Нічия'?'var(--b)':'var(--r)';lastTab=null;
const cell=(v,l)=>`<div><div style="font-size:22px;font-weight:800">${v}</div><small class=mut>${l}</small></div>`;
const pos=L.ft=='l'?order().indexOf(S.club)+1:0,trw=pos?TBL()[S.club]:null;
app.innerHTML=`<div class=scr style="text-align:center">
<div style="display:inline-block;background:var(--p2);border-radius:20px;padding:6px 14px;font-size:14px">${L.title}${L.ft=='l'&&L.home!=null?(L.home?' · 🏠 вдома':' · ✈ на виїзді'):''}${L.sim?' · симуляція':''}</div>
<h2 style="margin:12px 0 4px;color:${pc}">${L.res}</h2>
<div class=card style="padding:18px 8px;margin-top:8px"><div style="display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center">
<div style="font-weight:800;font-size:18px"><span style="color:${colN(L.mn)}">●</span><br>${esc(L.mn)}</div>
<div class=score style="font-size:52px">${L.gf}:${L.ga}</div>
<div style="font-weight:800;font-size:18px"><span style="color:${colN(L.on)}">●</span><br>${esc(L.on)}</div></div></div>
${L.out?'<div class=card>🚫 Ти не грав у цьому матчі</div>':`<div class=card><div class=mut>Оцінка гравця</div><div class=big style="color:${L.r>=7?'var(--g)':L.r>=5.5?'var(--b)':'var(--r)'}">${L.r}</div><div style="display:grid;grid-template-columns:repeat(${S.pos=='G'?5:4},1fr);gap:4px;margin-top:6px">${cell(s.g,'голи')}${cell(s.a,'асисти')}${cell(s.po,'паси')}${cell(s.tk,'відбори')}${S.pos=='G'?cell(s.sv,'сейви'):''}</div></div>`}
<div class=card>+${L.xp} XP · мораль ${L.dm>=0?'+':''}${L.dm} · +€${L.inc}k${L.tr&&L.tr[0]!=L.tr[1]?` · довіра ${L.tr[0]}→${L.tr[1]}`:''}${L.note?`<br>${L.note}`:''}</div>
${trw?`<div class=card>${LG[S.lg].f} Таблиця: <b>${pos} місце</b> · ${trw.pt} очок</div>`:''}
${S.phase=='window'?'<div class=card>🏁 Сезон завершено!</div>':''}<button class="btn g" onclick="tab='o';hub()">Далі</button></div>`}

/* ---------- ЦІЛІ СЕЗОНУ ---------- */
const GOALDEF={
  g:{n:n=>`Забити ${n} голів`,v:()=>S.ss.g},
  ga:{n:n=>`Голи + асисти: ${n}`,v:()=>S.ss.g+S.ss.s},
  cs:{n:n=>`${n} сухих матчів`,v:()=>S.ss.cs||0},
  sv:{n:n=>`${n} сейвів`,v:()=>S.ss.sv||0},
  r:{n:n=>`Середня оцінка ${n}+`,v:()=>S.ss.a?+(S.ss.r/S.ss.a).toFixed(1):0},
  cup:{n:n=>`Кубок: ${n} перемоги`,v:()=>S.cup.t},
  pos:{n:n=>`Фініш у топ-${n}`,v:()=>order().indexOf(S.club)+1,inv:1}};
const goalRw=()=>Math.round(S.wage*5);
function mkGoals(){
  const o=ovr(),cs=cl(Math.round(CL[S.club].s/12-1),2,7);
  const main={F:{k:'g',t:Math.round(3+o/14)},M:{k:'ga',t:Math.round(3+o/12)},D:{k:'cs',t:cs},G:{k:'sv',t:Math.round(22+o/3)}}[S.pos];
  const rk=[...CL.keys()].sort((a,b)=>CL[b].s-CL[a].s).indexOf(S.club)+1;
  const second=Math.random()<.5?{k:'r',t:o<60?6.7:7.1}:{k:'pos',t:Math.max(1,rk-2)};
  S.goals=[main,second,{k:'cup',t:2}];
}
function goalOk(g){const v=GOALDEF[g.k].v();return GOALDEF[g.k].inv?(v>0&&v<=g.t&&S.ss.a>0):v>=g.t}
function goalsCard(){
  if(!S.goals)return '';
  return `<div class=card><b>🎯 Цілі сезону</b>${S.goals.map(g=>{const d=GOALDEF[g.k],v=d.v(),ok=goalOk(g);
    return `<div class="row sp" style="padding:6px 0;border-bottom:1px solid #ffffff10"><span>${ok?'✅':'⬜'} ${d.n(g.t)}</span><span class=mut>${d.inv?(S.ss.a?'зараз '+v:'—'):v+'/'+g.t}</span></div>`}).join('')}<div class=mut style="margin-top:6px">За кожну: €${goalRw()}k і +2 репутації</div></div>`}
function evalGoals(){
  const rw=goalRw();
  S.lastGoals=S.goals.map(g=>({...g,ok:goalOk(g)}));
  S.lastGoalRw=0;
  for(const g of S.lastGoals)if(g.ok){S.money+=rw;S.rep+=2;S.lastGoalRw+=rw;S.tot.gd=(S.tot.gd||0)+1}
}
function goalsResCard(){
  if(!S.lastGoals)return '';
  return `<div class=card><b>🎯 Цілі сезону</b>${S.lastGoals.map(g=>`<div style="padding:5px 0">${g.ok?'✅':'❌'} ${GOALDEF[g.k].n(g.t)}</div>`).join('')}<div class=mut>Нагорода: €${S.lastGoalRw}k</div></div>`}

/* ---------- СЕРІЯ ПЕНАЛЬТІ (кубок, плей-оф турнірів, нічия) ---------- */
let PN=null;
function pens(f,gf,ga,st,sim){PN={f,gf,ga,st,sim,a:0,b:0,ka:0,kb:0,la:[],lb:[],turn:'a',phase:'pick',msg:'',fin:false};penUI()}
function penDone(){const P=PN;
  if(P.ka<5||P.kb<5){const ra=Math.max(0,5-P.ka),rb=Math.max(0,5-P.kb);return P.a>P.b+rb||P.b>P.a+ra}
  return P.ka==P.kb&&P.a!=P.b}
function penPick(d){const P=PN;if(!P||P.phase!='pick')return;let goal,txt;
  if(P.turn=='a'){
    if(S.pos!='G'&&d>=0){
      const kd=Math.random()<.2?1:(Math.random()<.5?0:2),miss=.04+(100-S.st.sht)/500;
      if(Math.random()<miss){goal=false;txt='Мимо воріт!'}
      else if(kd==d&&Math.random()<.85){goal=false;txt='Воротар відбив!'}
      else{goal=true;txt='ГОЛ! ⚽'}
    }else{goal=Math.random()<.74;txt=goal?'ГОЛ! ⚽':'Не забили'}
    P.ka++;if(goal)P.a++;P.la.push(goal);
  }else{
    if(S.pos=='G'&&d>=0){
      const sd=Math.random()<.24?1:(Math.random()<.5?0:2);
      if(Math.random()<.08){goal=false;txt='Суперник схибив!'}
      else if(sd==d&&Math.random()<.6+S.st.def/400){goal=false;txt='ТИ ВІДБИВ! 🧤'}
      else{goal=true;txt='Гол суперника'}
    }else{goal=Math.random()<.74;txt=goal?'Гол суперника':'Суперник не забив'}
    P.kb++;if(goal)P.b++;P.lb.push(goal);
  }
  P.msg=txt;P.phase='res';P.fin=penDone();
  penUI()}
function penNext(){const P=PN;
  if(P.fin){const win=P.a>P.b,{f,gf,ga,st,sim}=P;PN=null;return after(f,gf,ga,st,sim,win)}
  P.turn=P.turn=='a'?'b':'a';P.phase='pick';penUI()}
function penUI(){const P=PN,row=a=>a.map(x=>x?'⚽':'❌').join(' ')||'—';
  let ctl;
  if(P.phase=='res')ctl=`<div class=card><h2 style="margin:0">${P.msg}</h2></div><button class="btn g" onclick="penNext()">${P.fin?'Завершити':'Далі'}</button>`;
  else{const mine=P.turn=='a',manual=mine?S.pos!='G':S.pos=='G';
    ctl=manual?`<h3>${mine?'Твій удар — куди б\'єш?':'Удар суперника — куди стрибаєш?'}</h3><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">${['⬅<br>Ліво','⬆<br>Центр','➡<br>Право'].map((n,i)=>`<button class="btn b" style="padding:22px 4px" onclick="penPick(${i})">${n}</button>`).join('')}</div>`
      :`<button class="btn b" onclick="penPick(-1)">▶ ${mine?'Удар твоєї команди':'Удар суперника'}</button>`}
  app.innerHTML=`<div class=scr style="text-align:center"><div class=mut>${P.f.name}</div><h2>Серія пенальті</h2><div class=score>${P.a}:${P.b}</div>
<div class=card><div class="row sp"><span>${esc(tmMe(P.f).n)}</span><span>${row(P.la)}</span></div><div class="row sp" style="margin-top:6px"><span>${esc(tmOp(P.f).n)}</span><span>${row(P.lb)}</span></div></div>${ctl}</div>`}

/* ---------- ЗБІРНА ---------- */
const tmMe=f=>f&&f.t=='n'?NT[S.nat.c]:CL[S.club];
const tmOp=f=>f&&f.t=='n'?NT[f.opp]:CL[f.opp];
function natRes(gf,ga,st,r){const N=S.nat;N.caps++;N.g+=st.g;N.a+=st.a;
  const sc=N.sc=N.sc||{a:0,g:0,s:0};sc.a++;sc.g+=st.g;sc.s+=st.a;
  if(st.g>0)N.news=`⚽ Гол за збірну! Всього: ${N.g}`;else N.news=gf>ga?'🏆 Збірна перемогла!':gf<ga?'Збірна програла.':'Нічия.'}
function natCard(){
  const N=S.nat;
  if(N===null)return `<div class=card><b>🌍 Збірна</b><div class=mut style="margin:4px 0 8px">Ти ще не обрав збірну. Обери країну — тебе можуть викликати з наступного сезону.</div><button class=btn style="margin:0" onclick="natScr()">Обрати збірну</button></div>`;
  if(!N)return '';
  const t=NT[N.c],soon=S.season<N.from;
  return `<div class=card><div class="row sp"><b>${t.f} ${esc(t.n)}</b><span class=mut>сила ${t.s}</span></div><div class=mut style="margin-top:4px">${soon?'Виклики почнуться з наступного сезону.':`Шанс виклику: <b style="color:var(--g)">${Math.round(callChance()*100)}%</b> · матчів ${N.caps} · голів ${N.g}`}</div>${N.news?`<div style="margin-top:6px">${N.news}</div>`:''}<button class=sm style="margin-top:10px" onclick="ntSq(${N.c})">👥 Склад збірної</button></div>`}
let npv=-1;
function natScr(){npv=NT.findIndex(n=>n.id=='UA');app.innerHTML=`<div class=scr><h2>Обери збірну</h2><select onchange="npv=+this.value">${NT.map((n,i)=>`<option value=${i} ${npv==i?'selected':''}>${n.f} ${n.n} · сила ${n.s}</option>`).join('')}</select><p class=mut>Вибір остаточний. Чим слабша збірна, тим легше потрапити до складу.</p><button class="btn g" onclick="natSet()">Підтвердити</button><button class=btn onclick="tab='o';hub()">Назад</button></div>`}
function natSet(){if(npv<0)return;S.nat={c:npv,from:S.season+1,caps:0,g:0,a:0,dec:{},opp:{},news:'',called:0,sc:{a:0,g:0,s:0}};mkSeq();save();tab='o';hub()}


/* ---------- ДОВІРА ТРЕНЕРА / СКЛАД ---------- */
const targetTrust=sv=>cl(50+(ovr()+S.rep/10-(sv-8))*4,5,95);
function trustUpd(r,lu){const tg=targetTrust(CL[S.club].s);let d=(tg-S.trust)*.06;
  if(lu=='s')d+=(r-6.4)*3;else if(lu=='b')d+=(r-6.4)*4+1;else d-=.5;
  if(lu!='o')d+=.7*itLv('analyst');
  S.trust=cl(Math.round((S.trust+d)*10)/10,0,100)}
function lineup(){const k=S.season+'_'+S.step;if(S.lu&&S.lu.k==k)return S.lu.v;
  if(S.ban>0){S.lu={k,v:'o'};save();return 'o'}
  const R=roleOf(S.trust);let v='o';if(Math.random()<R.start)v='s';else if(Math.random()<R.sub)v='b';
  S.lu={k,v};save();return v}
function luNote(f){
  if(f.lu=='o'&&S.ban>0)return `<div class=mut style="margin-bottom:10px">⛔ Дискваліфікація: пропускаєш ще ${S.ban} матч(і). Картки треба відбувати.</div>`;
  if(f.lu=='b')return '<div class=mut style="margin-bottom:10px">🪑 Ти на лаві запасних. Вийдеш на заміну приблизно на 62-й хвилині — заслужи довіру тренера.</div>';
  if(f.lu=='o')return `<div class=mut style="margin-bottom:10px">🚫 Тебе немає в заявці на цей матч (${roleOf(S.trust).n}). Тренуйся і користуйся кожним шансом, щоб підняти довіру тренера.</div>`;
  return ''}

/* ---------- ДЕРБІ ---------- */
const DRB='Шахтар Донецьк|Динамо Київ,Карпати Львів|Рух Львів,Дніпро-1|Кривбас,Карабах|Нефтчі,Сабах|Зіря Баку,Манчестер Сіті|Манчестер Юнайтед,Арсенал|Тоттенгем,Ліверпуль|Евертон,Челсі|Вест Гем,Астон Вілла|Вулвергемптон,Брайтон|Крістал Пелас,Фулгем|Брентфорд,Реал Мадрид|Барселона,Атлетіко Мадрид|Реал Мадрид,Севілья|Реал Бетіс,Атлетік Більбао|Реал Сосьєдад,Валенсія|Вільярреал,Хетафе|Райо Вальєкано,Баварія|Боруссія Дортмунд,Айнтрахт|Майнц,Вердер|Санкт-Паулі,Штутгарт|Хоффенгайм,Боруссія Менхенгладбах|Баєр Леверкузен,ПСЖ|Марсель,Ліон|Сент-Етьєн,Ніцца|Монако,Лілль|Ланс,Ренн|Нант';
const RV={};DRB.split(',').forEach(p=>{const[a,b]=p.split('|');RV[a]=RV[a]||b;RV[b]=RV[b]||a});
/* офіційний принципіал із списку; якщо немає — клуб найближчої сили */
function rivalOf(li,ci){const t=LG[li].t,n=RV[t[ci].n];
  if(n){const i=t.findIndex(x=>x.n==n);if(i>=0)return i}
  let b=-1,bd=1e9;t.forEach((x,i)=>{if(i==ci)return;const d=Math.abs(x.s-t[ci].s)-(x.s>t[ci].s?.01:0);if(d<bd){bd=d;b=i}});return b}
/* капітан клубу: у твоєму клубі — ти, якщо маєш пов'язку; інакше старший сильний гравець основи */
function capOf(li,ci){
  if(li==S.lg&&ci==S.club&&S.cap)return{name:S.name,me:1};
  const sq=squad(li,ci),x=xi(sq);let b=null,bs=-1e9;
  for(const p of sq){if(p.role=='G'||!x.has(p))continue;const s=Math.min(p.age,34)*.9+p.o*.6;if(s>bs){bs=s;b=p}}
  return b?{name:b.name,me:0}:null}
function sqScr(li,ci){
  const t=LG[li].t[ci],sq=squad(li,ci).slice(),mine=li==S.lg&&ci==S.club,x=xi(sq),ord={G:0,D:1,M:2,F:3},oc=o=>o>=80?'var(--g)':o>=65?'var(--b)':'var(--t)',cp=capOf(li,ci),rv=rivalOf(li,ci);
  sq.sort((a,b)=>ord[a.role]-ord[b.role]||b.o-a.o);
  const row=(p,me)=>{let st='';
    if(p.slot!=null&&!me){const v=S.lst[li][ci][p.slot];st=p.role=='G'?`🧤 ${v[2]}`:`⚽ ${v[0]} · 🅰 ${v[1]}`}
    if(me)st=p.role=='G'?`🧤 ${S.ss.sv||0}`:`⚽ ${S.ss.g} · 🅰 ${S.ss.s}`;
    const isC=me?(mine&&S.cap):(cp&&!cp.me&&cp.name==p.name);
    return `<div class="row sp" style="padding:7px 0;border-bottom:1px solid #ffffff10${me?';background:#2ee59d22;border-radius:8px;padding-left:6px;padding-right:6px':''}"><span>${PI[p.role]} <b>${esc(p.name)}</b>${isC?' 🎖':''}${p.tal&&p.age<=23?' 🌟':''}${me?' <span class=mut>(ти)</span>':''}<br><small class=mut>${POS[p.role]} · ${p.age} р.${me?' · '+roleOf(S.trust).n:x.has(p)?' · основа':''}${st?' · '+st:''}</small></span><b style="color:${oc(p.o)};font-size:20px">${p.o}</b></div>`};
  const meRow=mine?row({name:S.name,role:S.pos,o:ovr(),age:S.age},true):'';
  app.innerHTML=`<div class=scr><div class="row sp"><h2><b style="color:${colN(t.n)}">●</b> ${esc(t.n)}</h2><button class=sm onclick="hub()">✕</button></div><div class=mut style="margin:-6px 0 10px">${LG[li].f} ${LG[li].n} · сила ${t.s}</div><div class=card style="padding:10px 14px">🎖 Капітан сезону: <b>${cp?esc(cp.name):'—'}</b>${cp&&cp.me?' <span class=mut>(ти)</span>':''}${rv>=0?`<div class=mut style="margin-top:4px">🔥 Дербі: ${esc(LG[li].t[rv].n)}</div>`:''}<div class=mut style="margin-top:4px">🌟 — молодий талант</div></div><div class=card>${meRow}${sq.map(p=>row(p,false)).join('')}</div><button class=btn onclick="hub()">Назад</button></div>`}
let acc={s:0,a:0,h:0};
const tg=k=>{acc[k]^=1;hub()};
function seasonsList(){return S.hist.slice().reverse().map(h=>`<div class=card><b>Сезон ${h.s} · ${esc(h.c)}</b><div class=mut>${h.pos} місце · ${h.a} матчів · ${h.g} г · ${h.as} п · ${h.r} · рейтинг ${h.o}</div></div>`).join('')||'<p class=mut>Поки що порожньо.</p>'}
function awardsList(){return (S.awards||[]).slice().reverse().map(a=>`<div class=card><b>Сезон ${a.season}</b>${awardRow('🥇 Золотий м\'яч',a.ball)}${awardRow('👟 Золота бутса',a.boot)}${awardRow('🧤 Найкращий воротар',a.gk)}${awardRow('🌟 Найкращий молодий гравець',a.young)}</div>`).join('')||'<p class=mut>Поки що немає.</p>'}

/* ---------- СТАТИСТИКА ПОТОЧНОГО СЕЗОНУ ---------- */
function seasonCard(){
  const s=S.ss,a=s.a,r=TBL()[S.club],pos=order().indexOf(S.club)+1,n=S.nat&&S.nat.sc&&S.nat.sc.a?S.nat.sc:null;
  const cell=(v,l)=>`<div><div style="font-size:26px;font-weight:800">${v}</div><small class=mut>${l}</small></div>`;
  const rt=a?(s.r/a).toFixed(1):'—';
  const cells=S.pos=='G'?[cell(a,'матчів'),cell(s.sv||0,'сейвів'),cell(s.cs||0,'сухих'),cell(rt,'оцінка')]:[cell(a,'матчів'),cell(s.g,'голів'),cell(s.s,'асистів'),cell(rt,'оцінка')];
  const ln=(l,v)=>`<div class="row sp" style="padding:6px 0;border-top:1px solid #ffffff10"><span>${l}</span><b>${v}</b></div>`;
  return `<div class=card><b>📈 Цей сезон · ${S.season}</b><div style="display:grid;grid-template-columns:repeat(4,1fr);text-align:center;gap:6px;margin:10px 0">${cells.join('')}</div>
${ln(LG[S.lg].f+' Ліга',`${pos} місце · ${r.pt} очок <span class=mut>(${r.w}-${r.d}-${r.l})</span>`)}
${ln('🏆 Кубок',S.cup.alive?`раунд ${S.cup.t+1} з 3`:S.cup.t>=3?'виграно!':`вибув (перемог: ${S.cup.t})`)}
${(s.yc||s.rc||S.ban>0)?ln('🟨🟥 Картки',`🟨 ${s.yc||0} · 🟥 ${s.rc||0}${S.ban>0?` · ⛔ пропуск ${S.ban}`:''}`):''}
${n?ln(NT[S.nat.c].f+' Збірна',`${n.a} матчів · ⚽ ${n.g} · 🅰 ${n.s}`):''}</div>`}

/* ---------- СКЛАД ЗБІРНОЇ ---------- */
function natLi(n){const m={UA:0,AZ:1,ENG:2,ES:3,DE:4,FR:5}[n.id];if(m!=null)return m;const c={CONMEBOL:3,CAF:5,AFC:1,CONCACAF:2}[n.conf];return c!=null?c:[4,5,3,2,0][NT.indexOf(n)%5]}
const _ns={};
function ntSquad(i){const n=NT[i],se=S?S.season:1,key=i+'_'+se+'_'+n.s;if(_ns[key])return _ns[key];
  const li=natLi(n);
  return _ns[key]=_R.map((role,j)=>{const gen=Math.floor((se-1+(j*3+i)%6)/6),h=hr(77,i,j,gen);
    return{name:nameAt(li,(gen*60+i)*20+j),role,o:Math.round(j<4?n.s-1+7*h:n.s+({G:-8,D:-3,M:-4,F:-5})[role]+9*h-4)}})}
function ntSq(i){
  const n=NT[i],sq=ntSquad(i).slice(),mine=S.nat&&S.nat.c==i,x=xi(sq),ord={G:0,D:1,M:2,F:3},oc=o=>o>=80?'var(--g)':o>=65?'var(--b)':'var(--t)';
  sq.sort((a,b)=>ord[a.role]-ord[b.role]||b.o-a.o);
  const row=(p,me)=>`<div class="row sp" style="padding:7px 0;border-bottom:1px solid #ffffff10${me?';background:#2ee59d22;border-radius:8px;padding-left:6px;padding-right:6px':''}"><span>${PI[p.role]} <b>${esc(p.name)}</b>${me?' <span class=mut>(ти)</span>':''}<br><small class=mut>${POS[p.role]}${me?` · ${S.nat.caps} матчів · ⚽ ${S.nat.g} · 🅰 ${S.nat.a}`:x.has(p)?' · основа':''}</small></span><b style="color:${oc(p.o)};font-size:20px">${p.o}</b></div>`;
  const meRow=mine?row({name:S.name,role:S.pos,o:ovr()},true):'';
  app.innerHTML=`<div class=scr><div class="row sp"><h2>${n.f} ${esc(n.n)}</h2><button class=sm onclick="hub()">✕</button></div><div class=mut style="margin:-6px 0 10px">Збірна · сила ${n.s}</div><div class=card>${meRow}${sq.map(p=>row(p,false)).join('')}</div><button class=btn onclick="hub()">Назад</button></div>`}

/* ---------- ІСТОРІЯ ТУРНІРІВ ---------- */
function hallList(){const h=(S.hall||[]).slice().reverse();if(!h.length)return '<p class=mut>Поки що порожньо.</p>';
  const by={};h.forEach(x=>(by[x.s]=by[x.s]||[]).push(x));
  return Object.keys(by).sort((a,b)=>b-a).map(s=>`<div class=card><b>Сезон ${s}</b>${by[s].map(x=>`<div class="row sp" style="padding:5px 0"><span>${esc(x.t)}</span><b style="color:${x.me?'var(--g)':'inherit'}">${x.me?'🎉 ':''}${esc(x.w)}</b></div>`).join('')}</div>`).join('')}

/* ---------- ТРЕНУВАННЯ: вартість, комплекси, таланти ---------- */
const trCost=v=>Math.ceil(v*v/300*(1+Math.pow(Math.max(0,v-55),2)/450));
const COMBO=[
{k:'ath',e:'🏃',n:'Атлетичний комплекс',d:'+1 Швидкість, Витривалість',s:['spd','sta']},
{k:'tech',e:'🎯',n:'Технічний комплекс',d:'+1 Удар, Пас, Дриблінг',s:['sht','pas','dri']},
{k:'tac',e:'🛡',n:'Тактичний комплекс',d:'+1 Захист, Пас, Витривалість',s:['def','pas','sta']}];
const comboCost=c=>Math.ceil(c.s.filter(k=>S.st[k]<99).reduce((a,k)=>a+trCost(S.st[k]),0)*.85);
function trainCombo(k){const c=COMBO.find(x=>x.k==k);if(!c)return;const ks=c.s.filter(q=>S.st[q]<99);if(!ks.length)return;const cost=comboCost(c);if(S.tp<cost)return;
  S.tp-=cost;ks.forEach(q=>S.st[q]++);save();hub()}
const TAL=[
{k:'xpb',e:'📚',n:'Швидке навчання',d:'+10% XP за кожен матч (за рівень)',p:[400,900,1800]},
{k:'cool',e:'🧊',n:'Холодна голова',d:'Мораль падає після поразок на 25% менше (за рівень)',p:[300,700,1400]},
{k:'clutch',e:'🔥',n:'Великі матчі',d:'+0.2 до оцінки в кожному матчі (за рівень)',p:[500,1100,2200]}];
const talLv=k=>(S&&S.tal&&S.tal[k])||0;
function buyTal(k){const it=TAL.find(x=>x.k==k),l=talLv(k);if(!it||l>=it.p.length||S.tp<it.p[l])return;
  S.tal=S.tal||{};S.tp-=it.p[l];S.tal[k]=l+1;save();hub()}

/* ---------- РЕЙТИНГИ: топ-10 за весь час, топ гравців, топ клубів ---------- */
let rkTab='g';
function atlAdd(){S.atl=S.atl||{};
  for(let li=0;li<LG.length;li++)for(let ci=0;ci<LG[li].t.length;ci++)for(let sl=0;sl<4;sl++){
    const st=S.lst[li][ci][sl];if(!(st[0]||st[1]||st[2]))continue;
    const nm=pname(li,ci,sl),k=li+'|'+nm,e=S.atl[k]||(S.atl[k]={n:nm,c:LG[li].t[ci].n,l:li,g:0,a:0,s:0});
    e.c=LG[li].t[ci].n;e.g+=st[0];e.a+=st[1];e.s+=st[2]}
  const ks=Object.keys(S.atl);
  if(ks.length>600){const keep=new Set();['g','a','s'].forEach(f=>ks.sort((a,b)=>S.atl[b][f]-S.atl[a][f]).slice(0,100).forEach(k=>keep.add(k)));ks.forEach(k=>{if(!keep.has(k))delete S.atl[k]})}}
/* підсумок за минулі сезони + поточний сезон */
function atlList(f){const m={},ix={g:0,a:1,s:2}[f];
  for(const k in (S.atl||{}))m[k]={...S.atl[k]};
  for(let li=0;li<LG.length;li++)for(let ci=0;ci<LG[li].t.length;ci++)for(let sl=0;sl<4;sl++){
    const v=S.lst[li][ci][sl][ix];if(!v)continue;
    const nm=pname(li,ci,sl),k=li+'|'+nm,e=m[k]||(m[k]={n:nm,c:LG[li].t[ci].n,l:li,g:0,a:0,s:0});
    e.c=LG[li].t[ci].n;e[f]+=v}
  return Object.values(m)}
function rkRow(i,name,sub,val,me,lab){return `<div class="row sp" style="padding:7px 0;border-bottom:1px solid #ffffff10${me?';background:#2ee59d22;border-radius:8px;padding-left:6px;padding-right:6px':''}"><span>${i}. <b>${esc(name)}</b>${me?` <span class=mut>(${lab||'ти'})</span>`:''}<br><small class=mut>${sub}</small></span><b style="font-size:20px">${val}</b></div>`}
function rkTable(title,arr,me,lab){
  if(me&&me.v>0)arr.push(me);
  arr.sort((a,b)=>b.v-a.v||(a.u?1:0)-(b.u?1:0));
  const top=arr.slice(0,10),ix=arr.findIndex(x=>x.u);
  return `<div class=card><b>${title}</b>${top.map((x,i)=>rkRow(i+1,x.n,x.sub,x.v,x.u,lab)).join('')||'<p class=mut>Поки що немає даних.</p>'}${ix>=10?`<div class=mut style="margin:10px 0 2px">Твоє місце: ${ix+1}</div>${rkRow(ix+1,arr[ix].n,arr[ix].sub,arr[ix].v,1,lab)}`:''}</div>`}
function rkAll(f){
  const title={g:'Голи',a:'Асисти',s:'Сейви'}[f],ut={g:S.tot.g,a:S.tot.s,s:S.tot.sv||0}[f];
  const arr=atlList(f).filter(e=>e[f]>0).map(e=>({n:e.n,sub:`${LG[e.l].f} ${esc(e.c)}`,v:e[f]}));
  return rkTable(`🏆 Топ-10 за весь час · ${title}`,arr,{n:S.name,sub:`${LG[S.lg].f} ${esc(CL[S.club].n)}`,v:ut,u:1})
    +`<div class=mut style="margin-bottom:12px">Рахується з моменту оновлення: усі завершені сезони плюс поточний.</div>`}
function rkOvr(){const arr=[];
  LG.forEach((l,li)=>l.t.forEach((t,ci)=>squad(li,ci).forEach(p=>arr.push({n:p.name,sub:`${PI[p.role]} ${POS[p.role]} · ${p.age} р.${p.tal&&p.age<=23?' 🌟':''} · ${l.f} ${esc(t.n)}`,v:p.o}))));
  return rkTable('⭐ Топ-10 гравців за рейтингом · зараз',arr,{n:S.name,sub:`${PI[S.pos]} ${POS[S.pos]} · ${S.age} р. · ${LG[S.lg].f} ${esc(CL[S.club].n)}`,v:ovr(),u:1})}
function rkClubs(){const arr=[];
  LG.forEach((l,li)=>l.t.forEach((t,ci)=>arr.push({n:t.n,sub:`${l.f} ${esc(l.n)}`,v:t.s,u:li==S.lg&&ci==S.club})));
  EX.forEach(e=>arr.push({n:e.n,sub:'🌍 Інші країни',v:e.s}));
  return rkTable('🏟 Топ-10 клубів за силою',arr,null,'твій клуб')}
function rkPage(){
  const tabs=[['g','⚽ Голи'],['a','🅰 Асисти'],['s','🧤 Сейви'],['o','⭐ Рейтинг'],['c','🏟 Клуби'],['r','🏛 Рекорди']];
  const chips=`<div class=row style="gap:6px;margin-bottom:10px;flex-wrap:wrap">${tabs.map(([k,n])=>`<button class="chip ${rkTab==k?'on':''}" style="flex:1 1 30%;text-align:center;padding:8px 2px;font-size:13px" onclick="rkTab='${k}';hub()">${n}</button>`).join('')}</div>`;
  return `<h2>🏅 Рейтинги</h2>${chips}${rkTab=='c'?rkClubs():rkTab=='o'?rkOvr():rkTab=='r'?rkRec():rkAll(rkTab)}`}

/* ---------- КАРТКИ ---------- */
function cardRed(n){S.ban=(S.ban||0)+n;S.ss.rc=(S.ss.rc||0)+1;S.tot.rc=(S.tot.rc||0)+1;S.morale=cl(S.morale-4,0,100);S.rep=Math.max(0,S.rep-1)}

/* ---------- РЕКОРДИ ЛІГ ---------- */
function recUp(li,a,b,x,y){
  if(!S.rec)S.rec=LG.map(()=>({}));if(!S.run)S.run=LG.map(l=>l.t.map(()=>0));
  const R=S.rec[li]||(S.rec[li]={}),t=LG[li].t,me=li==S.lg,rn=S.run[li];
  rn[a]=x>=y?rn[a]+1:0;rn[b]=y>=x?rn[b]+1:0;
  for(const c of [a,b])if(!R.unb||rn[c]>R.unb.v)R.unb={v:rn[c],club:t[c].n,s:S.season,u:me&&c==S.club};
  const d=Math.abs(x-y);
  if(d>0&&(!R.win||d>R.win.d)){const wn=x>y?a:b,ls=x>y?b:a;R.win={d,sc:Math.max(x,y)+':'+Math.min(x,y),w:t[wn].n,l:t[ls].n,s:S.season,u:me&&wn==S.club}}}
function recSeason(){
  if(!S.rec)S.rec=LG.map(()=>({}));
  LG.forEach((l,li)=>{const R=S.rec[li]||(S.rec[li]={});
    l.t.forEach((t,ci)=>{
      const pt=S.tblAll[li][ci].pt;if(!R.pts||pt>R.pts.v)R.pts={v:pt,club:t.n,s:S.season,u:li==S.lg&&ci==S.club};
      for(let sl=0;sl<3;sl++){const g=S.lst[li][ci][sl][0];if(g>0&&(!R.gl||g>R.gl.v))R.gl={v:g,name:pname(li,ci,sl),club:t.n,s:S.season}}});
    if(li==S.lg&&S.ss.g>0&&(!R.gl||S.ss.g>=R.gl.v))R.gl={v:S.ss.g,name:S.name,club:CL[S.club].n,s:S.season,u:1}})}
function rkRec(){
  const rl=(ic,t,v,sub,u)=>`<div class="row sp" style="padding:6px 0;border-bottom:1px solid #ffffff10"><span>${ic} ${t}<br><small class=mut>${sub}</small></span><b style="font-size:18px${u?';color:var(--g)':''}">${v}</b></div>`;
  const H=S.hist||[];let mine='';
  if(H.length){
    const bg=H.reduce((b,h)=>h.g>b.g?h:b,H[0]),ba=H.reduce((b,h)=>h.as>b.as?h:b,H[0]),br=H.filter(h=>h.a>=10).reduce((b,h)=>h.r>b.r?h:b,{r:0,s:0}),bo=H.reduce((b,h)=>h.o>b.o?h:b,H[0]);
    mine=`<div class=card><b>👤 Твої рекорди</b>${rl('⚽','Найбільше голів за сезон',bg.g,`сезон ${bg.s} · ${esc(bg.c)}`)}${rl('🅰','Найбільше асистів за сезон',ba.as,`сезон ${ba.s} · ${esc(ba.c)}`)}${br.s?rl('⭐','Найкраща середня оцінка',br.r,`сезон ${br.s} · ${esc(br.c)}`):''}${rl('📈','Найвищий рейтинг',bo.o,`сезон ${bo.s}`)}</div>`}
  const cards=LG.map((l,li)=>{const R=(S.rec&&S.rec[li])||{},g=R.gl,u=R.unb,w=R.win,p=R.pts;
    return `<div class=card><b>${l.f} ${esc(l.n)}</b>`
      +(g?rl('⚽','Найбільше голів за сезон',g.v,`${esc(g.name)} · ${esc(g.club)} · сезон ${g.s}${g.u?' · ⭐ це ти!':''}`,g.u):rl('⚽','Найбільше голів за сезон','—','ще немає'))
      +(u&&u.v>0?rl('🛡','Найдовша серія без поразок',u.v,`${esc(u.club)} · сезон ${u.s}${u.u?' · ⭐ твій клуб':''}`,u.u):rl('🛡','Найдовша серія без поразок','—','ще немає'))
      +(w?rl('💥','Найбільша перемога',w.sc,`${esc(w.w)} — ${esc(w.l)} · сезон ${w.s}${w.u?' · ⭐ твій клуб':''}`,w.u):rl('💥','Найбільша перемога','—','ще немає'))
      +(p?rl('📈','Найбільше очок за сезон',p.v,`${esc(p.club)} · сезон ${p.s}${p.u?' · ⭐ твій клуб':''}`,p.u):rl('📈','Найбільше очок за сезон','—','ще немає'))
      +`</div>`}).join('');
  return `${mine}${cards}<div class=mut style="margin-bottom:12px">Рекорди рахуються з моменту оновлення. Серії без поразок переходять між сезонами.</div>`}

/* ---------- ЗАВЕРШЕННЯ КАР'ЄРИ ---------- */
function retireCard(){if(S.age<35||S.age>40)return '';
  return `<div class=card><b>🏁 Завершення кар'єри</b><div class=mut style="margin:4px 0 8px">Тобі ${S.age} р. Можна піти на пенсію зараз або грати далі. Після 40 років кар'єра завершиться автоматично.</div><button class=btn style="margin:0" onclick="retire()">Завершити кар'єру</button></div>`}
function retire(){if(!confirm("Завершити кар'єру? Повернутись у гру буде неможливо."))return;S.retired=true;save();tab='o';hub()}
function finalScr(){
  const t=S.tot,H=S.hist||[],aw=S.awards||[],cnt=k=>aw.filter(a=>a[k]&&a[k].isUser).length;
  const ball=cnt('ball'),boot=cnt('boot'),gk=cnt('gk'),yg=cnt('young'),pers=ball+boot+gk+yg;
  const titles=H.filter(h=>h.pos==1).length,cups=H.filter(h=>h.cup>=3).length,eu=(S.hall||[]).filter(x=>x.me);
  const peak=Math.max(ovr(),...H.map(h=>h.o)),clubs=[...new Set(H.map(h=>h.c))];
  const best=H.reduce((b,h)=>(!b||h.g>b.g)?h:b,null);
  const sc=titles*8+cups*3+eu.length*12+pers*10+Math.floor(t.g/10)+Math.floor(peak/5)+(S.nat?Math.floor(S.nat.caps/5):0);
  const rank=sc>=200?'👑 Легенда світового футболу':sc>=120?'🌟 Зірка світового рівня':sc>=60?'⭐ Топ-гравець':sc>=25?'✅ Професіонал':'🙂 Гравець';
  const ln=(l,v)=>`<div class="row sp" style="padding:6px 0;border-bottom:1px solid #ffffff10"><span>${l}</span><b>${v}</b></div>`;
  const myAw=aw.flatMap(a=>[["🥇 Золотий м'яч",a.ball],['👟 Золота бутса',a.boot],['🧤 Найкращий воротар',a.gk],['🌟 Найкращий молодий гравець',a.young]].filter(x=>x[1]&&x[1].isUser).map(x=>`<div class="row sp" style="padding:5px 0"><span>${x[0]}</span><span class=mut>сезон ${a.season}</span></div>`)).join('');
  const myTr=eu.map(x=>`<div class="row sp" style="padding:5px 0"><span>🏆 ${esc(x.t)}</span><span class=mut>сезон ${x.s}</span></div>`).join('');
  return `<div style="text-align:center"><div style="font-size:48px">🏁</div><h2 style="margin:4px 0">${esc(S.name)}</h2><div class=mut>Кар'єру завершено · ${S.age} р. · ${H.length} сезонів</div><div style="font-size:20px;font-weight:800;margin:10px 0 14px;color:var(--g)">${rank}</div></div>
<div class=card><b>📊 Підсумок</b>${ln('Фінальний рейтинг',ovr())}${ln('Найвищий рейтинг',peak)}${ln('Матчі',t.a)}${ln('Голи',t.g)}${ln('Передачі',t.s)}${ln('Сейви',t.sv||0)}${ln('Середня оцінка',t.a?(t.r/t.a).toFixed(2):'—')}${best?ln('Найкращий сезон за голами',`${best.g} (сезон ${best.s})`):''}${ln('Картки',`🟨 ${t.yc||0} · 🟥 ${t.rc||0}`)}${ln('Сезонів капітаном',`${S.capN||0} 🎖`)}${S.nat?ln(NT[S.nat.c].f+' Збірна',`${S.nat.caps} матчів · ${S.nat.g} голів`):''}</div>
<div class=card><b>🏛 Зал слави</b>${ln('Чемпіонства в лізі',titles)}${ln('Національні кубки',cups)}${ln('Міжнародні трофеї',eu.length)}${ln('Особисті нагороди',pers)}${myTr||myAw?`<div style="margin-top:8px">${myTr}${myAw}</div>`:'<div class=mut style="margin-top:8px">Нагород поки немає.</div>'}</div>
<div class=card><b>🏟 Клуби</b><div class=mut style="margin-top:4px">${clubs.map(esc).join(' → ')||'—'}</div></div>
<button class=btn onclick="tab='s';stTab='hist';hub()">📊 Повна статистика та історія</button><button class="btn g" onclick="menu()">Головне меню</button>`}
