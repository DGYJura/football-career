/* extras.js — доповнення поверх career.js / clubs.js / match.js (підключається ПІСЛЯ match.js, ПЕРЕД game.js).
   • вік гравців усюди (нагороди, бомбардири, збірні, рейтинги) + «завершив кар'єру» для тих, хто вже пішов
   • 💎 геніїв: раз на ~5 сезонів у світі з'являється вундеркінд, сильніший за звичайний талант
   • 🎯 Пушкаш (найкращий гол сезону) + 🎬 повтор голів у матчі та перегляд повтору найкращого гола
   • 🎤 інтерв'ю: пишеш відповідь сам, гра аналізує її і видає новини */

/* ================= ГЕНІЇ ================= */
const genSpec=k=>({k,se:5*k+1+Math.floor(hr(11,k,0,0)*5),li:Math.floor(hr(11,k,1,0)*6),c0:hr(11,k,2,0),j:Math.floor(hr(11,k,3,0)*4)});
const genClub=g=>Math.floor(g.c0*LG[g.li].t.length);
const nameGn=(li,k)=>{const P=NMP[li];return nameAt(li,P.Ln.length*P.F.length-1-k*37)};
function genAt(li,ci,j,se){const kb=Math.floor((se-1)/5);
  for(let k=kb;k>=Math.max(0,kb-4);k--){const g=genSpec(k);if(g.li!=li||g.j!=j||g.se>se||genClub(g)!=ci)continue;const a=17+se-g.se;if(a<=34)return{k,age:a}}
  return null}
const _gs={};
function genSlot(li,ci){const se=S?S.season:1,key=li+'_'+ci+'_'+se;if(key in _gs)return _gs[key];let r=-1;for(let j=0;j<4;j++)if(genAt(li,ci,j,se)){r=j;break}return _gs[key]=r}
/* кар'єра гравця в слоті (як у clubs.js) + геній у відповідному слоті й сезоні */
function plr(li,ci,j){const se=S?S.season:1,key=li+'_'+ci+'_'+j+'_'+se;if(_pc[key])return _pc[key];
  const gn=j<4?genAt(li,ci,j,se):null;
  if(gn)return _pc[key]={name:nameGn(li,gn.k),gen:900+gn.k,age:gn.age,tal:true,gn:1};
  let g=0,st=1,age=18+Math.floor(hr(li,ci,j,900)*18),ret=34+Math.floor(hr(li,ci,j,901)*7);
  if(ret<age)ret=age+Math.floor(hr(li,ci,j,902)*3);
  let end=st+(ret-age);
  while(se>end){g++;st=end+1;age=17+Math.floor(hr(li,ci,j,910+g)*4);ret=34+Math.floor(hr(li,ci,j,960+g)*7);end=st+(ret-age)}
  return _pc[key]={name:nameAt(li,g*LG[li].t.length*16+ci*16+j),gen:g,age:age+se-st,tal:hr(li,ci,j,2000+g)<.07}}
function squad(li,ci){const se=S?S.season:1,s=LG[li].t[ci].s,key=li+'_'+ci+'_'+se+'_'+s;if(_sq[key])return _sq[key];
  const out=_R.map((role,j)=>{const p=plr(li,ci,j),h=hr(li,ci,j,p.gen),a=p.age,
    adj=(a<22?-(22-a)*(p.gn?.5:p.tal?.8:1.6):a>30?-(a-30)*1.2:0)+(p.tal&&!p.gn?6:0),
    base=p.gn?s+12+8*h:j<4?s-1+7*h:s+({G:-8,D:-3,M:-4,F:-5})[role]+9*h-4,o=Math.round(base+adj);
    return{name:p.name,role,age:a,tal:p.tal,gn:p.gn,o:p.gn?Math.min(99,o):o,slot:j<4?j:undefined}});
  const kb={};out.slice(0,4).forEach(p=>kb[p.role]=Math.max(kb[p.role]||0,p.o));
  out.forEach((p,j)=>{if(j>=4&&kb[p.role]!=null)p.o=Math.min(p.o,kb[p.role]-1)});
  return _sq[key]=out}
/* геній забиває/рятує помітно більше за звичайних гравців */
function distTo(li,ci,n,w,idx){const gj=genSlot(li,ci),ww=w.map((x,i)=>i==gj?x*1.9:x),sm=ww[0]+ww[1]+ww[2];
  for(let i=0;i<n;i++){const r=Math.random()*sm;let s=0,slot=0;for(let j=0;j<3;j++){s+=ww[j];if(r<s){slot=j;break}}S.lst[li][ci][slot][idx]++}}
function addStats(li,ci,gf,ga,oppS,myS,opts){
  const u=opts||{},ug=u.userClub?(u.ug||0):0,ua=u.userClub?(u.ua||0):0;
  distGoals(li,ci,Math.max(0,gf-ug));distAssists(li,ci,Math.max(0,Math.round(gf*.7)-ua));
  if(!(u.userClub&&S.pos=='G')){let sv=ri(0,3)+(ga===0?ri(1,3):0)+(oppS>myS?1:0);if(genSlot(li,ci)==3)sv=Math.round(sv*1.35);S.lst[li][ci][3][2]+=sv}}
const gnCard=()=>{const g=S.gnews;return g?`<div class=card><b>💎 Новий геній світового футболу</b><div style="margin:6px 0"><b>${esc(g.n)}</b> · ${LG[g.li].f} ${esc(g.c)} · 17 р.</div><div class=mut>Такі таланти з'являються раз на ~5 сезонів. Він уже в складі клубу!</div><button class=sm style="margin-top:8px" onclick="sqScr(${g.li},${g.ci})">👥 Подивитись склад</button></div>`:''};
const _newSeason=newSeason;
newSeason=function(){_newSeason();S.bg=null;S.gnews=null;S.iv=null;
  const k=Math.floor((S.season-1)/5),g=genSpec(k);
  if(g.se==S.season){const ci=genClub(g);S.gnews={n:nameGn(g.li,k),c:LG[g.li].t[ci].n,li:g.li,ci};newsAdd(`💎 У ${esc(S.gnews.c)} з'явився геній ${esc(S.gnews.n)} — про нього говорить увесь футбол`)}};

/* ================= ВІК СКРІЗЬ ================= */
function awardRow(title,a,k){
  if(!a||!a.name)return '';
  const stat=a.pus?`Оцінка гола: ${a.sc}/100${a.d?` · удар з ~${a.d} м`:''}${a.opp?` · проти ${esc(a.opp)}`:''}`:a.role=='G'?`${a.sv} сейвів`:`${a.g} голів${a.a?`, ${a.a} асистів`:''}`;
  return `<div style="padding:8px 0;border-bottom:1px solid #ffffff12"><div class=mut>${title}</div><b>${esc(a.name)}</b>${a.gn?' 💎':''} <span class=mut>· ${esc(a.club)} · ${LG[a.li].f} ${LG[a.li].n}${a.age!=null?' · '+a.age+' р.':''}</span><div class=mut>${stat}${a.isUser?' · ⭐ це ти!':''}</div>${a.fr&&k!=null?`<button class=sm style="margin-top:6px" onclick="rpAw(${k})">▶ Дивитись повтор</button>`:''}</div>`}
function topsCard(aw){
  if(!aw||!aw.tops)return '';
  return `<div class=card><b>⚽ Бомбардири ліг</b>${aw.tops.map(t=>t&&t.g>0?`<div class="row sp" style="padding:6px 0;border-bottom:1px solid #ffffff10"><span>${LG[t.li].f} ${esc(t.name)}${t.gn?' 💎':''}${t.isUser?' ⭐':''}<br><small class=mut>${esc(t.club)}${t.age!=null?' · '+t.age+' р.':''}</small></span><b>${t.g}</b></div>`:'').join('')}</div>`}
function calcAwards(){
  let boot={v:-1,g:-1},ball={v:-1},gk={v:-1},young={v:-1};
  const push=(li,ci,name,g,a,sv,coef,role,isUser,age,gn)=>{
    const club=LG[li].t[ci].n,bv=g*coef,o={g,a,sv,role,name,club,li,ci,isUser,age,gn};
    if(bv>boot.v||(bv==boot.v&&g>boot.g))boot={v:bv,...o};
    if(role!='G'){const pv=(g+0.8*a)*coef;if(pv>ball.v)ball={v:pv,...o}}
    else{const kv=sv*coef;if(kv>gk.v)gk={v:kv,...o}}};
  const cand=[];
  for(let li=0;li<LG.length;li++){
    const coef=LG_COEF[li];
    for(let ci=0;ci<LG[li].t.length;ci++)for(let slot=0;slot<4;slot++){
      const st=S.lst[li][ci][slot],pl=plr(li,ci,slot);
      push(li,ci,pl.name,st[0],st[1],st[2],coef,ROLE[slot],false,pl.age,pl.gn);
      if(st[0]>=2)cand.push({pl,li,ci});
      if(pl.age<=21){const yv=ROLE[slot]=='G'?st[2]*coef*.25:(st[0]+.8*st[1])*coef;if(yv>young.v)young={v:yv,g:st[0],a:st[1],sv:st[2],role:ROLE[slot],name:pl.name,club:LG[li].t[ci].n,li,ci,isUser:false,age:pl.age,gn:pl.gn}}}}
  push(S.lg,S.club,S.name,S.ss.g,S.ss.s,S.ss.sv||0,LG_COEF[S.lg],S.pos,true,S.age,0);
  if(S.age<=21){const yv=S.pos=='G'?(S.ss.sv||0)*LG_COEF[S.lg]*.25:(S.ss.g+.8*S.ss.s)*LG_COEF[S.lg];if(yv>young.v)young={v:yv,g:S.ss.g,a:S.ss.s,sv:S.ss.sv||0,role:S.pos,name:S.name,club:CL[S.club].n,li:S.lg,ci:S.club,isUser:true,age:S.age}}
  const tops=LG.map((l,li)=>{let b=null;
    for(let ci=0;ci<l.t.length;ci++)for(let slot=0;slot<3;slot++){const g=S.lst[li][ci][slot][0];if(!b||g>b.g){const pl=plr(li,ci,slot);b={name:pl.name,club:l.t[ci].n,g,li,age:pl.age,gn:pl.gn}}}
    if(li==S.lg&&S.ss.g>=b.g&&S.ss.g>0)b={name:S.name,club:l.t[S.club].n,g:S.ss.g,li,isUser:true,age:S.age};
    return b});
  /* Пушкаш: найкращий гол сезону. Твої live-голи оцінюються за дальністю, кутом, швидкістю й проходом з м'ячем */
  const w=cand.length?cand[ri(0,cand.length-1)]:{pl:plr(0,0,0),li:0,ci:0},wsc=Math.round(52+rnd(0,32)+(w.pl.gn?8:0));
  const pus=S.bg&&S.bg.sc>wsc?{pus:1,isUser:true,name:S.name,club:CL[S.club].n,li:S.lg,ci:S.club,age:S.age,sc:S.bg.sc,d:S.bg.d,mn:S.bg.mn,opp:S.bg.opp,fr:S.bg.fr,mt:S.bg.mt,role:S.pos}
    :{pus:1,isUser:false,name:w.pl.name,club:LG[w.li].t[w.ci].n,li:w.li,ci:w.ci,age:w.pl.age,gn:w.pl.gn,sc:wsc,d:ri(18,36),role:'F'};
  return {ball,boot,gk,tops,young,pus}}
function awardsList(){return (S.awards||[]).map((a,k)=>`<div class=card><b>Сезон ${a.season}</b>${awardRow('🥇 Золотий м\'яч',a.ball)}${awardRow('👟 Золота бутса',a.boot)}${awardRow('🧤 Найкращий воротар',a.gk)}${awardRow('🌟 Найкращий молодий гравець',a.young)}${awardRow('🎯 Пушкаш',a.pus,k)}</div>`).reverse().join('')||'<p class=mut>Поки що немає.</p>'}
const _win=win;
win=function(){let h=_win();const aw=S.lastAwards,k=S.awards.length-1;if(!aw||!aw.pus)return h;
  const row=awardRow('🎯 Пушкаш · найкращий гол сезону',aw.pus,k),m='<div class=mut style="margin-top:8px">Голи й сейви';
  return h.includes(m)?h.replace(m,row+m):h+`<div class=card>${row}</div>`};
function leadersHTML(li,cat){
  const idx={g:0,a:1,sv:2}[cat];let arr=[];
  for(let ci=0;ci<LG[li].t.length;ci++)for(let slot=0;slot<4;slot++){
    const val=S.lst[li][ci][slot][idx];
    if(val>0){const pl=plr(li,ci,slot);arr.push({name:pl.name,club:LG[li].t[ci].n,ci,val,role:ROLE[slot],age:pl.age,gn:pl.gn})}}
  if(li==S.lg&&(cat!='sv'||S.pos=='G')){
    const uval=cat=='g'?S.ss.g:cat=='a'?S.ss.s:(S.ss.sv||0);
    arr.push({name:S.name,club:LG[li].t[S.club].n,ci:S.club,val:uval,role:S.pos,user:true,age:S.age})}
  arr=arr.filter(x=>x.val>0||x.user).sort((a,b)=>b.val-a.val||a.name.localeCompare(b.name)).slice(0,12);
  if(!arr.length)return '<div class=card><p class=mut>Ще немає статистики.</p></div>';
  const title={g:'Бомбардири',a:'Асистенти',sv:'Сейви'}[cat];
  return `<div class=card><b>${title} · ${LG[li].f} ${LG[li].n}</b>${arr.map((x,i)=>`<div class="row sp" style="padding:6px 0;border-bottom:1px solid #ffffff10"><span>${i+1}. <b style="color:${colN(x.club)}">●</b> ${esc(x.name)}${x.gn?' 💎':''}${x.user?' <span class=mut>(ти)</span>':''}<br><small class=mut>${esc(x.club)}${x.age!=null?' · '+x.age+' р.':''}</small></span><b>${x.val}</b></div>`).join('')}</div>`}
/* склад клубу: 💎 геній, 🌟 талант */
function sqScr(li,ci){
  const t=LG[li].t[ci],sq=squad(li,ci).slice(),mine=li==S.lg&&ci==S.club,x=xi(sq),ord={G:0,D:1,M:2,F:3},oc=o=>o>=80?'var(--g)':o>=65?'var(--b)':'var(--t)',cp=capOf(li,ci),rv=rivalOf(li,ci);
  sq.sort((a,b)=>ord[a.role]-ord[b.role]||b.o-a.o);
  const row=(p,me)=>{let st='';
    if(p.slot!=null&&!me){const v=S.lst[li][ci][p.slot];st=p.role=='G'?`🧤 ${v[2]}`:`⚽ ${v[0]} · 🅰 ${v[1]}`}
    if(me)st=p.role=='G'?`🧤 ${S.ss.sv||0}`:`⚽ ${S.ss.g} · 🅰 ${S.ss.s}`;
    const isC=me?(mine&&S.cap):(cp&&!cp.me&&cp.name==p.name);
    return `<div class="row sp" style="padding:7px 0;border-bottom:1px solid #ffffff10${me?';background:#2ee59d22;border-radius:8px;padding-left:6px;padding-right:6px':''}"><span>${PI[p.role]} <b>${esc(p.name)}</b>${isC?' 🎖':''}${p.gn?' 💎':p.tal&&p.age<=23?' 🌟':''}${me?' <span class=mut>(ти)</span>':''}<br><small class=mut>${POS[p.role]} · ${p.age} р.${me?' · '+roleOf(S.trust).n:x.has(p)?' · основа':''}${st?' · '+st:''}</small></span><b style="color:${oc(p.o)};font-size:20px">${p.o}</b></div>`};
  const meRow=mine?row({name:S.name,role:S.pos,o:ovr(),age:S.age},true):'';
  app.innerHTML=`<div class=scr><div class="row sp"><h2><b style="color:${colN(t.n)}">●</b> ${esc(t.n)}</h2><button class=sm onclick="hub()">✕</button></div><div class=mut style="margin:-6px 0 10px">${LG[li].f} ${LG[li].n} · сила ${t.s}</div><div class=card style="padding:10px 14px">🎖 Капітан сезону: <b>${cp?esc(cp.name):'—'}</b>${cp&&cp.me?' <span class=mut>(ти)</span>':''}${rv>=0?`<div class=mut style="margin-top:4px">🔥 Дербі: ${esc(LG[li].t[rv].n)}</div>`:''}<div class=mut style="margin-top:4px">🌟 — молодий талант · 💎 — геній</div></div><div class=card>${meRow}${sq.map(p=>row(p,false)).join('')}</div><button class=btn onclick="hub()">Назад</button></div>`}
/* склад збірної з віком */
function ntSquad(i){const n=NT[i],se=S?S.season:1,key=i+'_'+se+'_'+n.s+'_a';if(_ns[key])return _ns[key];const li=natLi(n);
  return _ns[key]=_R.map((role,j)=>{const off=(j*3+i)%6,gen=Math.floor((se-1+off)/6),ph=(se-1+off)%6,age=19+Math.floor(hr(79,i,j,gen)*8)+ph,h=hr(77,i,j,gen);
    return{name:nameAt(li,(gen*60+i)*20+j),role,age,o:Math.round(j<4?n.s-1+7*h:n.s+({G:-8,D:-3,M:-4,F:-5})[role]+9*h-4)}})}
function ntSq(i){
  const n=NT[i],sq=ntSquad(i).slice(),mine=S.nat&&S.nat.c==i,x=xi(sq),ord={G:0,D:1,M:2,F:3},oc=o=>o>=80?'var(--g)':o>=65?'var(--b)':'var(--t)';
  sq.sort((a,b)=>ord[a.role]-ord[b.role]||b.o-a.o);
  const row=(p,me)=>`<div class="row sp" style="padding:7px 0;border-bottom:1px solid #ffffff10${me?';background:#2ee59d22;border-radius:8px;padding-left:6px;padding-right:6px':''}"><span>${PI[p.role]} <b>${esc(p.name)}</b>${me?' <span class=mut>(ти)</span>':''}<br><small class=mut>${POS[p.role]} · ${p.age} р.${me?` · ${S.nat.caps} матчів · ⚽ ${S.nat.g} · 🅰 ${S.nat.a}`:x.has(p)?' · основа':''}</small></span><b style="color:${oc(p.o)};font-size:20px">${p.o}</b></div>`;
  const meRow=mine?row({name:S.name,role:S.pos,o:ovr(),age:S.age},true):'';
  app.innerHTML=`<div class=scr><div class="row sp"><h2>${n.f} ${esc(n.n)}</h2><button class=sm onclick="hub()">✕</button></div><div class=mut style="margin:-6px 0 10px">Збірна · сила ${n.s}</div><div class=card>${meRow}${sq.map(p=>row(p,false)).join('')}</div><button class=btn onclick="hub()">Назад</button></div>`}
/* рейтинги: вік, 🏁 для тих, хто завершив, 💎 */
function plAge(li,cn,nm){const ci=LG[li].t.findIndex(t=>t.n==cn);if(ci<0)return null;return squad(li,ci).find(p=>p.name==nm)||null}
function rkAll(f){
  const title={g:'Голи',a:'Асисти',s:'Сейви'}[f],ut={g:S.tot.g,a:S.tot.s,s:S.tot.sv||0}[f];
  const arr=atlList(f).filter(e=>e[f]>0).map(e=>{const p=plAge(e.l,e.c,e.n);return{n:e.n+(p&&p.gn?' 💎':''),sub:`${LG[e.l].f} ${esc(e.c)} · ${p?p.age+' р.':'🏁 завершив кар\'єру'}`,v:e[f]}});
  return rkTable(`🏆 Топ-10 за весь час · ${title}`,arr,{n:S.name,sub:`${LG[S.lg].f} ${esc(CL[S.club].n)} · ${S.retired?'🏁 завершив кар\'єру':S.age+' р.'}`,v:ut,u:1})
    +`<div class=mut style="margin-bottom:12px">Рахується з моменту оновлення: усі завершені сезони плюс поточний. Якщо гравець уже завершив кар'єру, замість віку показано 🏁.</div>`}
function rkOvr(){const arr=[];
  LG.forEach((l,li)=>l.t.forEach((t,ci)=>squad(li,ci).forEach(p=>arr.push({n:p.name+(p.gn?' 💎':''),sub:`${PI[p.role]} ${POS[p.role]} · ${p.age} р.${p.gn?'':p.tal&&p.age<=23?' 🌟':''} · ${l.f} ${esc(t.n)}`,v:p.o}))));
  return rkTable('⭐ Топ-10 гравців за рейтингом · зараз',arr,{n:S.name,sub:`${PI[S.pos]} ${POS[S.pos]} · ${S.retired?'🏁 завершив кар\'єру':S.age+' р.'} · ${LG[S.lg].f} ${esc(CL[S.club].n)}`,v:ovr(),u:1})}
function rkGen(){const se=S.season,rows=[];
  for(let k=Math.floor((se-1)/5);k>=0&&rows.length<8;k--){const g=genSpec(k);if(g.se>se)continue;
    const ci=genClub(g),cn=LG[g.li].t[ci].n,a=17+se-g.se,act=a<=34,p=act?squad(g.li,ci).find(p=>p.gn):null;
    rows.push(`<div class="row sp" style="padding:7px 0;border-bottom:1px solid #ffffff10"><span>💎 <b>${esc(nameGn(g.li,k))}</b><br><small class=mut>${LG[g.li].f} ${esc(cn)} · дебют: сезон ${g.se} · ${act?a+' р.':'🏁 завершив кар\'єру'}</small></span><b style="font-size:20px">${p?p.o:'—'}</b></div>`)}
  return `<div class=card><b>💎 Генії футболу</b><div class=mut style="margin:4px 0 8px">Раз на ~5 сезонів у світі з'являється геній — талант, сильніший за звичайних зірок.</div>${rows.join('')||'<p class=mut>Перший геній з’явиться незабаром.</p>'}</div>`}
function rkPage(){
  const tabs=[['g','⚽ Голи'],['a','🅰 Асисти'],['s','🧤 Сейви'],['o','⭐ Рейтинг'],['c','🏟 Клуби'],['i','💎 Генії'],['r','🏛 Рекорди']];
  const chips=`<div class=row style="gap:6px;margin-bottom:10px;flex-wrap:wrap">${tabs.map(([k,n])=>`<button class="chip ${rkTab==k?'on':''}" style="flex:1 1 30%;text-align:center;padding:8px 2px;font-size:13px" onclick="rkTab='${k}';hub()">${n}</button>`).join('')}</div>`;
  return `<h2>🏅 Рейтинги</h2>${chips}${rkTab=='c'?rkClubs():rkTab=='o'?rkOvr():rkTab=='r'?rkRec():rkTab=='i'?rkGen():rkAll(rkTab)}`}

/* ================= ПОВТОР ГОЛІВ І ПУШКАШ ================= */
const snap=m=>{const b=m.ball,o=[Math.round(b.x),Math.round(b.y)];for(const p of m.P)o.push(Math.round(p.x),Math.round(p.y));return o};
function drawFr(x,k,bg,fr,mt){
  const cam=cl(fr[1]-VH/2,0,H-VH);x.setTransform(k,0,0,k,0,-cam*k);x.drawImage(bg,0,0,W,H);
  x.textAlign='center';x.textBaseline='middle';x.font='bold 12px sans-serif';
  mt.p.forEach((p,i)=>{const px=fr[2+i*2],py=fr[3+i*2];if(py<cam-30||py>cam+VH+30)return;
    x.fillStyle='#0004';x.beginPath();x.ellipse(px+2,py+3,R,R*.8,0,0,7);x.fill();
    x.fillStyle=p[0];x.beginPath();x.arc(px,py,R,0,7);x.fill();x.lineWidth=p[2]?3:1.5;x.strokeStyle=p[2]?'#fff':'#0008';x.stroke();
    const wh=p[0]=='#ffffff';x.fillStyle=wh?'#000':'#fff';x.lineWidth=2.5;x.strokeStyle=wh?'#fff':'#000a';x.strokeText(p[1],px,py+.5);x.fillText(p[1],px,py+.5)});
  const bx=fr[0],by=fr[1];x.fillStyle='#0005';x.beginPath();x.arc(bx+1.5,by+2.5,BR,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(bx,by,BR,0,7);x.fill();x.strokeStyle='#000';x.lineWidth=1;x.stroke();
  x.setTransform(k,0,0,k,0,0);x.textAlign='left';x.fillStyle='#000a';x.fillRect(0,0,W,30);x.fillStyle='#ff5d6c';x.font='bold 16px sans-serif';x.fillText('● ПОВТОР',12,16)}
const lerpFr=(F,t)=>{const i=Math.min(F.length-2,Math.floor(t)),f=Math.min(1,t-i),A=F[i],B=F[i+1];return A.map((v,j)=>v+(B[j]-v)*f)};
const _mk=mk;
mk=function(f){const m=_mk(f);m.rb=[];m.t15=0;m.carry=0;m.rep=null;m.repQ=null;m.meta={p:m.P.map(p=>[p.col,p.n,p.u?1:0])};m.st.bg=null;return m};
const _nm=nextMoment;
nextMoment=function(){if(M){M.rb=[];M.carry=0}_nm()};
const _kick=kick;
kick=function(p,ang,pw,pass,tg){const b=M.ball;if(!pass){b.sx=p.x;b.sy=p.y;b.spd=pw;b.cr=p.u?(M.carry||0):0;b.shotBy=p}_kick(p,ang,pw,pass,tg)};
const _goal=goal;
goal=function(t){const m=M,b=m.ball,s=b.last,own=s&&s.u&&s.team==t&&b.shotBy===s;
  _goal(t);
  if(t==0&&m.rb&&m.rb.length>8){m.rb.push(snap(m));m.repQ=m.rb.slice();
    if(own){const d=Math.hypot(b.sx-W/2,b.sy),sc=cl(Math.round(d/420*60+Math.abs(b.sx-W/2)/(W/2)*14+Math.min(18,(b.cr||0)/25)+(b.spd||0)/900*8),0,100);
      if(!m.st.bg||sc>m.st.bg.sc)m.st.bg={sc,mn:m.min,d:Math.round(d/9.5),fr:m.repQ,mt:m.meta}}}};
const _upd=upd;
upd=function(dt){const m=M;
  if(m.rep){act=null;m.dt=dt;if(m.skip){m.skip=0;m.rep.t=1e9}m.rep.t+=dt*15;if(m.rep.t>=m.rep.f.length-1){m.rep=null;m.fz=.4}return}
  if(m.fz>0&&m.fz-dt<=0&&m.repQ){m.rep={f:m.repQ,t:0};m.repQ=null;m.fz=0;m.skip=0;act=null;return}
  _upd(dt);
  if(M===m&&m.fz<=0){const u=m.u;m.carry=m.ball.o===u?(m.carry||0)+Math.hypot(u.vx,u.vy)*dt:0;m.t15-=dt;if(m.t15<=0){m.t15=1/15;m.rb.push(snap(m));if(m.rb.length>80)m.rb.shift()}}};
const _draw=draw;
draw=function(){const m=M;if(!m.rep)return _draw();drawFr(m.cx,m.k,m.bg,lerpFr(m.rep.f,m.rep.t),m.meta)};
/* перегляд повтору найкращого гола (з нагород або з поточного сезону) */
let RPG=null,rpRaf=0;
function rpScr(g){if(!g||!g.fr)return;RPG=g;
  app.innerHTML=`<div class=hud><b>🎬 Повтор гола</b><span class=mut style="font-size:14px">${g.sc!=null?'оцінка '+g.sc+'/100':''}</span></div><div id=cw><canvas id=cv></canvas></div><div style="padding:12px 16px calc(12px + env(safe-area-inset-bottom))"><div class=grid2><button class="btn g" style="margin:0" onclick="rpScr(RPG)">↻ Ще раз</button><button class=btn style="margin:0" onclick="rpEnd()">Назад</button></div></div>`;
  const cw=$('#cw'),cv=$('#cv'),k=Math.min(cw.clientWidth/W,cw.clientHeight/VH),d=window.devicePixelRatio||1;
  cv.style.width=W*k+'px';cv.style.height=VH*k+'px';cv.width=W*k*d;cv.height=VH*k*d;const x=cv.getContext('2d');
  const sc=Math.min(k*d,2.2),bg=document.createElement('canvas');bg.width=Math.ceil(W*sc);bg.height=Math.ceil(H*sc);const bx=bg.getContext('2d');bx.setTransform(sc,0,0,sc,0,0);drawField(bx);
  cancelAnimationFrame(rpRaf);let t=0,last=0;const F=g.fr;
  const loop=ts=>{const dt=Math.min(.05,(ts-last)/1000||0);last=ts;t+=dt*15;drawFr(x,k*d,bg,lerpFr(F,Math.min(t,F.length-1)),g.mt);if(t<F.length-1)rpRaf=requestAnimationFrame(loop)};
  rpRaf=requestAnimationFrame(loop)}
const rpEnd=()=>{cancelAnimationFrame(rpRaf);hub()};
const rpAw=k=>{const a=S.awards[k];if(a&&a.pus&&a.pus.fr)rpScr({fr:a.pus.fr,mt:a.pus.mt,sc:a.pus.sc})};
const rpBest=()=>{if(S.bg)rpScr(S.bg)};
const _seasonCard=seasonCard;
seasonCard=function(){const h=_seasonCard();if(!S.bg)return h;const i=h.lastIndexOf('</div>');
  return h.slice(0,i)+`<div class="row sp" style="padding:6px 0;border-top:1px solid #ffffff10"><span>🎯 Найкращий гол сезону</span><b>${S.bg.sc}/100 <button class=sm onclick="rpBest()">▶</button></b></div>`+h.slice(i)};

/* ================= ІНТЕРВ'Ю І НОВИНИ ================= */
const IVQ=[
{q:'Як ти оцінюєш свою форму в цьому сезоні?'},
{q:'Багато хто каже, що ти — майбутнє футболу. Що відповіси?'},
{q:'Чи думаєш ти про перехід в інший клуб?'},
{q:'Що скажеш вболівальникам, які тебе підтримують?'},
{q:'Як ти ставишся до тренера та його тактики?'},
{q:'Чи мрієш ти про Золотий м\'яч?'},
{q:'Що скажеш про своїх суперників у лізі?'},
{q:'Як ти відновлюєшся після важких матчів?'},
{q:'Яка твоя головна мета на цей сезон?'},
{q:'Яка твоя мета в збірній?',c:()=>S.nat},
{q:'Ти забив хет-трик! Що відчуваєш?',c:()=>L&&L.st&&L.st.g>=3},
{q:'Ти зіграв невдало. Що сталося?',c:()=>L&&!L.out&&L.r<5},
{q:'Ти не потрапив до складу. Як сприймаєш рішення тренера?',c:()=>L&&L.out},
{q:'Дербі завершилось. Як ти оцінюєш матч?',c:()=>L&&L.title&&L.title.includes('ДЕРБІ')},
{q:'Ти — капітан команди. Що скажеш партнерам?',c:()=>S.cap}];
const IVW={hum:'команд тренер дякую вдяч працю скромн допомог вболівальн клуб стараюс вчуся навч поваж гордий разом'.split(' '),
 arr:'найкращ легко слабк геній непереможн чемпіон найсильн король зірка лідер нікому ніхто'.split(' '),
 rude:'дурн ідіот тупи ненавиджу бездар гівн сука лох нікчем огидн'.split(' '),
 trf:'перейд піду піти інший реал барселон баварі манчестер арсенал перехід контракт пропозиці залишу'.split(' '),
 loy:'залишусь залишуся лишуся вірний люблю мій вдома залишаюс'.split(' ')};
const IVF={humble:{m:3,r:1,t:2},arrogant:{m:-1,r:3,t:-2},rude:{m:-4,r:-4,t:-6},transfer:{m:0,r:2,t:-4},loyal:{m:5,r:1,t:3},neutral:{m:1,r:0,t:0},dodge:{m:0,r:0,t:-1}};
const IVL={humble:'Скромна відповідь',arrogant:'Зухвала відповідь',rude:'Грубі слова',transfer:'Натяк на відхід',loyal:'Слова вірності',neutral:'Нейтральна відповідь',dodge:'Без коментарів'};
const IVH={
 humble:['📰 {n} підкорив пресу скромністю: «{q}»','🤝 Фанати в захваті від слів {n}: «{q}»','💬 {n}: «{q}» — тренер {c} схвально кивнув'],
 arrogant:['🔥 {n} заявив: «{q}». Преса розділилась','😏 Зухвала заява {n}: «{q}»','📢 «{q}» — {n} підняв шум у медіа'],
 rude:['⚠ Скандал! {n} різко висловився: «{q}»','😡 Фанати {c} обурені словами {n}: «{q}»','🚨 Клуб {c} розбирається зі словами {n}: «{q}»'],
 transfer:['🔄 Чутки: {n} натякнув на відхід — «{q}»','💼 Агенти вже телефонують: {n} каже «{q}»','👀 Топ-клуби придивляються до {n}: «{q}»'],
 loyal:['❤ {n} залишається вірним {c}: «{q}»','🏟 «{q}» — {n} розчулив трибуни','🤗 Вболівальники {c} аплодують {n}: «{q}»'],
 neutral:['📰 {n} дав інтерв\'ю: «{q}»','🎙 {n} прокоментував: «{q}»','🗞 «{q}» — {n} про свою гру'],
 dodge:['🤐 {n} відмовився від коментарів','🙊 {n} пройшов повз журналістів без слів']};
const IVN={humble:'📈 Рейтинг симпатії до {n} зріс серед вболівальників {c}',arrogant:'🗣 Експерти досі сперечаються про слова {n}',rude:'📉 Спонсори дивляться косо на {n} після скандалу',transfer:'🔎 Скаути стежать за {n}: чи піде він з {c}?',loyal:'🎽 Фанати {c} роблять банер на підтримку {n}',neutral:'📰 Про {n} говорять у футбольних подкастах',dodge:'🕵 Журналісти цікавляться, чому мовчить {n}'};
function newsAdd(t){S.news=S.news||[];S.news.unshift({s:S.season,t});if(S.news.length>30)S.news.length=30}
function newsCard(){const n=S.news||[];if(!n.length)return '';const sh=acc.n?n.slice(0,15):n.slice(0,3);
  return `<div class=card><b>📰 Новини</b>${sh.map(x=>`<div style="padding:6px 0;border-bottom:1px solid #ffffff10"><small class=mut>Сезон ${x.s}</small><br>${x.t}</div>`).join('')}${n.length>3?`<button class=sm style="margin-top:8px" onclick="tg('n')">${acc.n?'▲ Згорнути':'▼ Усі новини'}</button>`:''}</div>`}
function newsTick(){if(!S.pn||!S.pn.length)return;S.pn.forEach(p=>p.left--);const d=S.pn.filter(p=>p.left<=0);S.pn=S.pn.filter(p=>p.left>0);
  d.forEach(p=>newsAdd(IVN[p.cat].replace('{n}',esc(S.name)).replace('{c}',esc(CL[S.club].n))))}
function ivPick(){const ok=IVQ.map((q,i)=>i).filter(i=>(!IVQ[i].c||IVQ[i].c())&&i!==S.ivl);const i=ok[ri(0,ok.length-1)];S.ivl=i;return i}
function ivAnalyze(t){const l=t.toLowerCase(),c=k=>IVW[k].filter(w=>l.includes(w)).length,h=c('hum'),a=c('arr'),r=c('rude'),tr=c('trf'),lo=c('loy');
  if(l.length<3)return 'dodge';if(r)return 'rude';if(tr&&tr>=lo)return 'transfer';if(lo)return 'loyal';if(a>h)return 'arrogant';if(h)return 'humble';return 'neutral'}
const ivCard=()=>S.iv==null||!IVQ[S.iv]?'':`<div class=card><b>🎤 Інтерв'ю</b><p>Журналіст: «${IVQ[S.iv].q}»</p><input id=ivt maxlength=140 placeholder="Напиши свою відповідь…"><div class=mut style="margin:6px 0 10px">Слова мають значення: скромність, грубість, натяки на відхід — усе потрапить у новини.</div><button class="btn g" style="margin-bottom:8px" onclick="ivAns()">Відповісти</button><button class=btn onclick="ivSkip()">Без коментарів</button></div>`;
function ivAns(){const el=$('#ivt');ivDo((el?el.value:'').trim())}
const ivSkip=()=>ivDo('');
function ivDo(t){
  const cat=ivAnalyze(t),fx=IVF[cat],n=esc(S.name),c=esc(CL[S.club].n);let rep=fx.r,extra='';
  if(cat=='arrogant'&&Math.random()<.35){rep-=5;extra=' Критики відповіли жорстко.';newsAdd(`📉 Експерти розкритикували ${n}: «надто самовпевнено»`)}
  if(cat!='dodge'&&Math.random()<.15){rep+=2;extra+=' Відео стало вірусним!';newsAdd(`🔥 Відео з інтерв'ю ${n} набрало мільйон переглядів`)}
  S.morale=cl(S.morale+fx.m,0,100);S.rep=Math.max(0,S.rep+rep);S.trust=cl(Math.round((S.trust+fx.t)*10)/10,0,100);
  const sn=esc(t.length>45?t.slice(0,42)+'…':t),H=IVH[cat];
  newsAdd(H[ri(0,H.length-1)].replace(/\{n\}/g,n).replace(/\{c\}/g,c).replace(/\{q\}/g,sn));
  (S.pn=S.pn||[]).push({cat,left:2});
  const f=(v,l)=>v?`${v>0?'+':''}${v} ${l}`:'';
  S.evMsg=`🎤 ${IVL[cat]}: ${[f(fx.m,'мораль'),f(rep,'репутація'),f(fx.t,'довіра тренера')].filter(Boolean).join(', ')||'без наслідків'}.${extra}`;
  S.iv=null;save();hub()}
/* огляд: інтерв'ю під карткою гравця, новини й геній — внизу */
const _ov=ov;
ov=function(){const h=_ov();if(S.retired||S.phase=='window')return h;const m='👥 Склад клубу</button></div>',i=h.indexOf(m),a=i<0?h:h.slice(0,i+m.length)+ivCard()+h.slice(i+m.length);return a+newsCard()+gnCard()};
/* після кожного матчу: Пушкаш-кандидат, інтерв'ю, новини */
const _after=after;
after=function(f,gf,ga,st,sim,pen){
  if(st&&st.bg&&(!S.bg||st.bg.sc>S.bg.sc))S.bg={...st.bg,opp:tmOp(f).n};
  const s0=S.step;S.iv=null;
  _after(f,gf,ga,st,sim,pen);
  if(S.step==s0)return;
  if(L&&!L.out&&L.st&&L.st.g>=3&&!L.sim)newsAdd(`🎩 Хет-трик! ${esc(S.name)} розгромив суперника (${L.gf}:${L.ga})`);
  if(S.phase=='window'&&S.lastAwards){const a=S.lastAwards,nm=x=>x&&x.name?(x.isUser?'🌟 '+esc(S.name):esc(x.name)):'—';
    newsAdd(`🥇 Золотий м'яч сезону ${a.season}: ${nm(a.ball)}`);
    if(a.pus){newsAdd(`🎯 Пушкаш сезону: ${nm(a.pus)} (${esc(a.pus.club)})`);if(a.pus.isUser){S.rep+=6;S.money+=300}}}
  else if(!S.retired&&S.ev<0&&Math.random()<.16)S.iv=ivPick();
  newsTick();save()};
