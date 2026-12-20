/* cups.js — Ліга чемпіонів, Ліга Європи, Ліга конференцій, кваліфікація й фінали збірних (ЧС, Євро, Копа Америка, Кубок Африки, Кубок Азії).
   Усі турніри — один універсальний рушій: групи по 4 (3 тури) + плей-оф в один матч. Решту матчів симулює гра, твої — граєш ти. */
const MD=[[[0,3],[1,2]],[[0,2],[3,1]],[[0,1],[2,3]]];
const koName=n=>({8:'1/8 фіналу',4:'Чвертьфінал',2:'Півфінал',1:'Фінал'}[n]||'Раунд');
const tnNS=T=>T.q?3:3+Math.log2(T.G.length*2);
const tnUK=T=>T.nt?(S.nat&&S.season>=S.nat.from?'N'+S.nat.c:null):'L'+S.lg+'_'+S.club;
const tnUI=T=>{const k=tnUK(T);return k?T.teams.findIndex(t=>t.k==k):-1};
const sim2=(a,b)=>[pois(1.3*Math.pow(a.s/b.s,1.5)),pois(1.3*Math.pow(b.s/a.s,1.5))];
const ntBusy=()=>!!(S.nat&&Object.values(S.T||{}).some(T=>T.nt&&T.teams.some(t=>t.k=='N'+S.nat.c)));
const gcmp=T=>(a,b)=>{const A=T.tb[a],B=T.tb[b];return B.pt-A.pt||(B.gf-B.ga)-(A.gf-A.ga)||B.gf-A.gf};

function tnNew(id,name,ic,teams,o){
  const n=teams.length,g=Math.ceil(n/4),z=teams.map(t=>t.s+rnd(-3,3)),od=[...teams.keys()].sort((a,b)=>z[b]-z[a]),G=Array.from({length:g},()=>[]);
  od.forEach((ti,i)=>{const r=Math.floor(i/g),c=i%g;G[r%2?g-1-c:c].push(ti)});
  const nk=o.q?0:Math.log2(g*2),fr=o.q?[.25,.45,.65]:o.nt?[1.01,1.02,1.03]:[.18,.28,.38];
  for(let r=0;r<nk;r++)fr.push(o.nt?1.04+.01*r:.5+.45*(r+1)/(nk+1));
  return S.T[id]={id,name,ic,nt:!!o.nt,q:!!o.q,qk:o.qk,slots:o.slots,teams,G,tb:teams.map(()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pt:0})),st:0,ko:[],win:-1,fr}}

/* клуби: за місцями в лігах минулого сезону + клуби інших країн */
function clubField(c){
  const Q=[[1,1,3,3,2,2],[1,1,2,2,2,2],[1,1,1,1,1,1]],off=l=>{let o=0;for(let x=0;x<c;x++)o+=Q[x][l];return o},t=[];
  LG.forEach((L,l)=>{const ord=S.po&&S.po[l]?S.po[l]:[...L.t.keys()].sort((a,b)=>L.t[b].s-L.t[a].s);for(let r=off(l);r<off(l)+Q[c][l];r++){const ci=ord[r];t.push({n:L.t[ci].n,s:L.t[ci].s,k:'L'+l+'_'+ci})}});
  const ex=EX.map((e,i)=>({n:e.n,s:e.s,k:'X'+i})).sort((a,b)=>b.s-a.s),a=[0,4,10][c],n=[4,6,10][c];
  return t.concat(ex.slice(a,a+n))}
/* збірні */
const ntAll=f=>NT.map((n,i)=>({n:n.n,s:n.s,i,k:'N'+i,c:n.conf})).filter(f);
const ntConf=c=>ntAll(t=>t.c==c);
const ntTop=(a,k)=>a.map(t=>[t,t.s+rnd(-4,4)]).sort((u,v)=>v[1]-u[1]).slice(0,k).map(x=>x[0]);
function ntFill(key,n,conf){
  const ids=[...new Set(S.qual[key]||[])];delete S.qual[key];
  const rest=ntAll(t=>!ids.includes(t.i)&&(!conf||t.c==conf)).sort((a,b)=>b.s-a.s);
  return ids.map(i=>ntAll(t=>t.i==i)[0]).concat(rest).slice(0,n)}
function tnSeason(){
  S.T={};if(!S.qual)S.qual={};if(!S.hall)S.hall=[];
  [0,1,2].forEach(c=>tnNew(['ucl','uel','uecl'][c],['Ліга чемпіонів','Ліга Європи','Ліга конференцій'][c],['🏆','🥈','🥉'][c],clubField(c),{}));
  const sn=S.season%4,fin=(id,nm,a)=>tnNew(id,nm,'🌍',a,{nt:1});
  if(sn==1){tnNew('eq','Кваліфікація Євро','🇪🇺',ntConf('UEFA'),{nt:1,q:1,qk:'eu',slots:16});fin('copa','Копа Америка',ntConf('CONMEBOL'));fin('afcon','Кубок Африки',ntTop(ntConf('CAF'),8))}
  if(sn==2)fin('euro','Євро',ntFill('eu',16,'UEFA'));
  if(sn==3){const sl={UEFA:12,CONMEBOL:5,CAF:6,AFC:5,CONCACAF:3};for(const c in sl)tnNew('wcq_'+c,'Кваліфікація ЧС · '+c,'🌎',ntConf(c),{nt:1,q:1,qk:'wc',slots:sl[c]});fin('asia','Кубок Азії',ntTop(ntConf('AFC'),8))}
  if(sn==0)fin('wc','Чемпіонат світу',ntFill('wc',32))}

/* матч користувача в етапі j турніру: [ti, ти_суперника] або null */
function tnTo(T,j){while(T.st<j)tnStage(T,T.st,null)}
function tnUF(T,j){tnTo(T,j);const ui=tnUI(T);if(ui<0||T.st!=j)return null;
  if(j<3){const G=T.G.find(G=>G.includes(ui)),sl=G.indexOf(ui);for(const [p,q] of MD[j]){if(p==sl&&G[q]!=null)return [ui,G[q]];if(q==sl&&G[p]!=null)return [ui,G[p]]}return null}
  const r=T.ko[j-3];if(!r)return null;const m=r.find(m=>m.a==ui||m.b==ui);return m?[ui,m.a==ui?m.b:m.a]:null}
function tnFixture(T,j,u){const o=T.teams[u[1]],f={comp:T.id,j,name:T.name+' · '+(j<3?'тур '+(j+1):koName(T.ko[j-3].length))};
  if(T.nt){f.t='n';f.opp=o.i}else{f.t='e';CL.xo={n:o.n,s:o.s};f.opp='xo';f.home=true}return f}
function tnRecord(f,gf,ga,pen){const T=S.T[f.comp],u=tnUF(T,f.j);if(u)tnStage(T,f.j,[u[0],u[1],gf,ga,pen])}

function tnStage(T,j,ur){
  if(T.st!=j)return;
  const R=(a,b)=>{if(ur&&((ur[0]==a&&ur[1]==b)||(ur[0]==b&&ur[1]==a)))return ur[0]==a?[ur[2],ur[3]]:[ur[3],ur[2]];return sim2(T.teams[a],T.teams[b])};
  if(j<3){
    T.G.forEach(G=>MD[j].forEach(([p,q])=>{const a=G[p],b=G[q];if(a==null||b==null)return;const [x,y]=R(a,b),A=T.tb[a],B=T.tb[b];
      A.p++;B.p++;A.gf+=x;A.ga+=y;B.gf+=y;B.ga+=x;if(x>y){A.w++;B.l++;A.pt+=3}else if(x<y){B.w++;A.l++;B.pt+=3}else{A.d++;B.d++;A.pt++;B.pt++}}));
    if(j==2)tnGroups(T);
  }else{
    const w=[];
    for(const m of T.ko[j-3]){const [x,y]=R(m.a,m.b);m.x=x;m.y=y;
      if(x==y){const pu=ur&&ur[4]!==undefined&&((ur[0]==m.a&&ur[1]==m.b)||(ur[0]==m.b&&ur[1]==m.a));
        m.w=pu?(ur[4]?ur[0]:(ur[0]==m.a?m.b:m.a)):(Math.random()<T.teams[m.a].s/(T.teams[m.a].s+T.teams[m.b].s)?m.a:m.b);m.p=1}
      else m.w=x>y?m.a:m.b;
      w.push(m.w)}
    if(w.length==1)T.win=w[0];else{const n=[];for(let i=0;i<w.length;i+=2)n.push({a:w[i],b:w[i+1]});T.ko.push(n)}
  }
  T.st=j+1}
function tnGroups(T){
  const gs=T.G.map(G=>G.filter(x=>x!=null).sort(gcmp(T)));T.gs=gs;
  if(T.q){const all=[];gs.forEach(g=>g.forEach((ti,r)=>all.push([r,ti])));
    all.sort((u,v)=>{const A=T.tb[u[1]],B=T.tb[v[1]];return u[0]-v[0]||B.pt-A.pt||(B.gf-B.ga)-(A.gf-A.ga)||B.gf-A.gf});
    T.qual=all.slice(0,T.slots).map(x=>x[1]);S.qual[T.qk]=(S.qual[T.qk]||[]).concat(T.qual.map(ti=>T.teams[ti].i));return}
  const n=[];for(let i=0;i<gs.length;i+=2){n.push({a:gs[i][0],b:gs[i+1][1]});n.push({a:gs[i+1][0],b:gs[i][1]})}T.ko=[n]}
/* кінець сезону: добиваємо всі турніри, записуємо переможців */
function tnFinish(){S.lastT=[];
  for(const T of Object.values(S.T)){const ns=tnNS(T);while(T.st<ns)tnStage(T,T.st,null);
    if(!T.q&&T.win>=0){const me=T.win==tnUI(T);S.hall.push({s:S.season,t:T.name,w:T.teams[T.win].n,me});S.lastT.push({ic:T.ic,t:T.name,w:T.teams[T.win].n,me});if(me)S.tot.t++}}}
const tnWinCard=()=>S.lastT&&S.lastT.length?`<div class=card><b>🏆 Переможці турнірів</b>${S.lastT.map(x=>`<div class="row sp" style="padding:5px 0"><span>${x.ic} ${esc(x.t)}</span><b style="color:${x.me?'var(--g)':'inherit'}">${x.me?'🎉 ТИ!':esc(x.w)}</b></div>`).join('')}</div>`:'';

/* ---------- перегляд турнірів ---------- */
let tnSel='ucl';
function tnPage(){
  const ks=Object.keys(S.T);if(!S.T[tnSel])tnSel=ks[0];const T=S.T[tnSel],ui=tnUI(T),nm=ti=>esc(T.teams[ti].n)+(T.nt?'':'');
  const chips=`<div class=row style="overflow-x:auto;gap:6px;margin:10px 0;-webkit-overflow-scrolling:touch">${ks.map(k=>`<button class="chip ${k==tnSel?'on':''}" style="white-space:nowrap;padding:8px 10px;flex:none" onclick="tnSel='${k}';hub()">${S.T[k].ic} ${esc(S.T[k].name)}</button>`).join('')}</div>`;
  const grp=T.G.map((G,gi)=>`<div class=card><b>Група ${'ABCDEFGHIJ'[gi]}</b><table><tr><th></th><th>Команда</th><th>І</th><th>±</th><th>О</th></tr>${G.filter(x=>x!=null).sort(gcmp(T)).map((ti,r)=>{const b=T.tb[ti];return `<tr class="${ti==ui?'me':''}"><td>${r+1}</td><td>${nm(ti)}</td><td>${b.p}</td><td>${b.gf-b.ga}</td><td>${b.pt}</td></tr>`}).join('')}</table></div>`).join('');
  const ko=T.ko.map(rd=>`<div class=card><b>${koName(rd.length)}</b>${rd.map(m=>`<div class="row sp" style="padding:5px 0;font-size:14px"><span style="flex:1;${m.w==m.a?'font-weight:700':''}">${nm(m.a)}</span><b>${m.x==null?'–':m.x+':'+m.y+(m.p?'п':'')}</b><span style="flex:1;text-align:right;${m.w==m.b?'font-weight:700':''}">${nm(m.b)}</span></div>`).join('')}</div>`).join('');
  const res=T.win>=0?`<div class=card>🏆 Переможець: <b>${nm(T.win)}</b></div>`:T.qual?`<div class=card><b>Кваліфікувались</b><div class=mut>${T.qual.map(nm).join(', ')}</div></div>`:'';
  const hall=(S.hall||[]).slice(-10).reverse().map(h=>`<div class="row sp" style="padding:4px 0"><span class=mut>С${h.s} · ${esc(h.t)}</span><b${h.me?' style="color:var(--g)"':''}>${esc(h.w)}</b></div>`).join('');
  return `${chips}<div class=mut style="margin-bottom:8px">${T.nt?(ui<0?'Твоя збірна не бере участі':'Твоя збірна бере участь'):(ui<0?'Твій клуб не бере участі':'Твій клуб бере участь')} · етап ${Math.min(T.st+1,tnNS(T))} з ${tnNS(T)}</div>${res}${T.st>=3||T.q?'':''}${grp}${ko}${hall?`<h3>Історія переможців</h3><div class=card>${hall}</div>`:''}`}
