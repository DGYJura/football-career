/* career.js — кар'єра: меню, створення, сезони, ліга, трансфери, екрани */

function menu(){S=load();if(S){CL=LG[S.lg].t;mkSeq()}app.innerHTML=`<div class=scr style="display:flex;flex-direction:column;justify-content:center"><div style="font-size:64px">⚽</div><h1>Кар'єра<br>гравця</h1><p class=mut>Один футболіст. Від слабкого клубу до зірки ліги.</p>${S?`<button class="btn g" onclick="tab='o';hub()">Продовжити · ${esc(S.name)} (${ovr()})</button>`:''}<button class="btn b" onclick="newC()">Нова кар'єра</button><button class=btn onclick="cfgS()">⚙ Налаштування</button></div>`}
function newC(){if(load()&&!confirm('Поточне збереження буде видалено. Почати нову кар\'єру?'))return;c={name:'',pos:'F',kit:0,skin:0,lg:0,club:starters(0)[0]};cr()}
function cr(){app.innerHTML=`<div class=scr><h2>Створи гравця</h2><input placeholder="Ім'я гравця" maxlength=14 value="${esc(c.name)}" oninput="c.name=this.value">
<h3>Позиція</h3><div class=grid2>${Object.entries(POS).map(([k,v])=>`<button class="chip ${c.pos==k?'on':''}" onclick="c.pos='${k}';cr()">${PI[k]} ${v}</button>`).join('')}</div>
<h3>Колір форми</h3><div class=row>${KITS.map((k,i)=>`<i class="sw ${c.kit==i?'on':''}" style="background:${k}" onclick="c.kit=${i};cr()"></i>`).join('')}</div>
<h3>Колір шкіри</h3><div class=row>${SK.map((k,i)=>`<i class="sw ${c.skin==i?'on':''}" style="background:${k}" onclick="c.skin=${i};cr()"></i>`).join('')}</div>
<h3>Ліга</h3><div class=grid2>${LG.map((l,i)=>`<button class="chip ${c.lg==i?'on':''}" onclick="c.lg=${i};c.club=starters(${i})[0];cr()">${l.f} ${l.n}</button>`).join('')}</div><h3>Стартовий клуб</h3>${starters(c.lg).map(i=>`<button class="chip wide ${c.club==i?'on':''}" onclick="c.club=${i};cr()"><b style="color:${colN(LG[c.lg].t[i].n)}">●</b> ${LG[c.lg].t[i].n} <span class=mut>· сила ${LG[c.lg].t[i].s}</span></button>`).join('')}
<button class="btn g" style="margin-top:12px" onclick="start()">Почати кар'єру</button><button class=btn onclick="menu()">Назад</button></div>`}
function start(){const b={spd:40,sht:40,pas:40,dri:40,sta:42,def:40},a={F:{sht:12,spd:8,dri:6},M:{pas:12,dri:6,sta:8},D:{def:14,sta:6,spd:3},G:{def:18,pas:4}}[c.pos];for(const k in a)b[k]+=a[k];
S={name:c.name.trim()||'Гравець',pos:c.pos,kit:c.kit,skin:c.skin,st:b,tp:10,age:17,season:1,lg:c.lg,club:c.club,wage:0,yrs:2,money:0,morale:60,rep:5,tot:{a:0,g:0,s:0,r:0,t:0,b:0,h:0},hist:[],ev:-1,phase:'play'};
CL=LG[S.lg].t;S.wage=wageFor(CL[S.club].s);newSeason();save();tab='o';hub()}

/* ---------- CAREER ---------- */
function rounds(){const n=CL.length;let a=[...Array(n).keys()].sort(()=>Math.random()-.5),R=[];for(let r=0;r<n-1;r++){R.push([...Array(n/2).keys()].map(i=>[a[i],a[n-1-i]]));a=[a[0],a[n-1],...a.slice(1,n-1)]}return R}
function mkSeq(){SEQ=[];for(let i=0;i<CL.length-1;i++){SEQ.push(i);if(i==2)SEQ.push('c0');if(i==5)SEQ.push('c1')}SEQ.push('c2')}
function newSeason(){mkSeq();S.tbl=CL.map(()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pt:0}));S.sch=rounds();S.cup={alive:true,t:0,o:null};S.step=0;S.ss={a:0,g:0,s:0,r:0};S.phase='play'}
function nxt(){while(S.step<SEQ.length){const s=SEQ[S.step];if(typeof s=='string'&&!S.cup.alive){S.step++;continue}return s}return null}
function fix(){const s=nxt();if(s===null)return null;
if(typeof s=='string'){const r=+s[1];if(S.cup.o==null){let o;do{o=ri(0,CL.length-1)}while(o==S.club);S.cup.o=o}return{t:'c',r,opp:S.cup.o,name:['Чвертьфінал','Півфінал','Фінал'][r]+' Кубка'}}
const p=S.sch[s].find(q=>q.includes(S.club));return{t:'l',r:s,opp:p[0]==S.club?p[1]:p[0],home:p[0]==S.club,name:'Ліга · тур '+(s+1)}}
function applyR(a,b,x,y){const A=S.tbl[a],B=S.tbl[b];A.p++;B.p++;A.gf+=x;A.ga+=y;B.gf+=y;B.ga+=x;if(x>y){A.w++;B.l++;A.pt+=3}else if(x<y){B.w++;A.l++;B.pt+=3}else{A.d++;B.d++;A.pt++;B.pt++}}
function leagueRound(r,gf,ga){for(const [a,b] of S.sch[r]){if(a==S.club)applyR(a,b,gf,ga);else if(b==S.club)applyR(a,b,ga,gf);else{const x=CL[a].s,y=CL[b].s;applyR(a,b,pois(1.3*Math.pow(x/y,1.5)),pois(1.3*Math.pow(y/x,1.5)))}}}
const order=()=>[...S.tbl.keys()].sort((a,b)=>{const A=S.tbl[a],B=S.tbl[b];return B.pt-A.pt||(B.gf-B.ga)-(A.gf-A.ga)||B.gf-A.gf});
function rate(s,gf,ga){let r=5.8+s.g*1.3+s.a*.9+s.tk*.25+s.po*.06-s.lo*.12+(gf>ga?.6:gf<ga?-.4:.1);if(S.pos=='G')r+=s.sv*.4+(ga==0?.7:-ga*.25);if(S.pos=='D')r+=ga==0?.5:-ga*.15;return +cl(r,1,10).toFixed(1)}
function after(f,gf,ga,st,sim){
const w=gf>ga,d=gf==ga;let note='',adv=w;
const r=sim?+cl(5.6+rnd(-.8,1.4)+st.g+st.a*.7,3,9.5).toFixed(1):rate(st,gf,ga);
if(f.t=='c'){if(d){adv=Math.random()<.5;note=adv?'Перемога в серії пенальті!':'Поразка в серії пенальті.'}
if(adv){S.cup.t++;if(S.cup.t>=3){S.cup.alive=false;S.tot.t++;note+=' 🏆 Ти виграв Кубок!'}}else S.cup.alive=false;S.cup.o=null}
else leagueRound(f.r,gf,ga);
const xp=Math.round(Math.max(3,r*1.6+st.g*2+st.a*1.5+(w?2:0))*(sim?.6:1)),dm=(w?4:d?0:-4)+(r>=8?3:r<5?-3:0);
S.tp+=xp;S.morale=cl(S.morale+dm,0,100);S.money+=S.wage;S.rep+=r>=8?2:r>=7?1:0;
for(const o of [S.tot,S.ss]){o.a++;o.g+=st.g;o.s+=st.a;o.r+=r}
S.tot.b=Math.max(S.tot.b||0,r);if(st.g>=3)S.tot.h=(S.tot.h||0)+1;S.step++;S.ev=-1;
L={title:f.name,opp:f.opp,gf,ga,r,xp,dm,st,note,sim,res:w?'Перемога':d?'Нічия':'Поразка'};
if(nxt()===null)closeSeason();else if(Math.random()<.4)S.ev=ri(0,EV.length-1);
save();post()}
function closeSeason(){const o=order(),pos=o.indexOf(S.club)+1;if(pos==1)S.tot.t++;
S.hist.push({s:S.season,c:CL[S.club].n,pos,a:S.ss.a,g:S.ss.g,as:S.ss.s,r:S.ss.a?+(S.ss.r/S.ss.a).toFixed(1):0,o:ovr(),cup:S.cup.t});
S.age++;S.yrs--;if(S.age>=31){S.st.spd=Math.max(30,S.st.spd-ri(1,2));S.st.sta=Math.max(30,S.st.sta-1)}else if(S.age<=22)S.tp+=15;
const e=ovr()+S.rep/8,pool=[];LG.forEach((l,li)=>l.t.forEach((t,ci)=>{if((li!=S.lg||ci!=S.club)&&t.s<=e+8&&t.s>=e-26)pool.push({l:li,c:ci,s:t.s})}));S.offers=pool.sort(()=>Math.random()-.5).slice(0,4).map(o=>({...o,w:wageFor(o.s),y:ri(2,4)}));
S.lp=pos;S.phase='window'}
function sign(i){const o=S.offers[i];S.lg=o.l;CL=LG[o.l].t;S.club=o.c;S.wage=o.w;S.yrs=o.y;S.morale=cl(S.morale+5,0,100);nextS()}
function stay(){if(S.yrs<=0){S.yrs=3}S.wage=Math.max(S.wage,wageFor(CL[S.club].s));nextS()}
function nextS(){S.season++;newSeason();save();tab='o';hub()}
function pick(i){const e=EV[S.ev].o[i][1];S.morale=cl(S.morale+(e.m||0),0,100);S.rep+=e.r||0;S.tp+=e.tp||0;S.money+=e.$||0;S.ev=-1;save();hub()}
function train(k){const cost=Math.ceil(S.st[k]**2/300);if(S.tp>=cost&&S.st[k]<99){S.tp-=cost;S.st[k]++;save();hub()}}
function simM(){const f=fix(),my=CL[S.club].s*(.9+S.morale/500)+(ovr()-50)*.2,op=CL[f.opp].s;
const gf=pois(1.3*Math.pow(my/op,1.6)),ga=pois(1.3*Math.pow(op/my,1.6)),st={g:0,a:0,po:ri(2,8),tk:ri(0,3),lo:ri(1,5),sv:S.pos=='G'?ri(1,6):0,sh:0,pa:0};
const pg={F:.45,M:.22,D:.07,G:0}[S.pos];for(let i=0;i<gf;i++){if(Math.random()<pg)st.g++;else if(Math.random()<pg*.8)st.a++}
after(f,gf,ga,st,1)}

/* ---------- CAREER SCREENS ---------- */
function hub(){if(!S)return menu();const T={o:ov,t:tb,r:tr,s:sts};
app.innerHTML=`<div class=scr>${T[tab]()}</div><nav>${[['o','🏠','Огляд'],['t','🏆','Ліга'],['r','💪','Тренінг'],['s','📊','Статистика']].map(a=>`<button class="${tab==a[0]?'on':''}" onclick="tab='${a[0]}';hub()">${a[1]}<small>${a[2]}</small></button>`).join('')}</nav>`}
function ov(){if(S.phase=='window')return win();const f=fix(),pos=order().indexOf(S.club)+1;
return `<div class="row sp"><h2>${esc(S.name)}</h2><button class=sm onclick="menu()">☰ Меню</button></div>
<div class=card><div class=row><div class=av style="background:${KITS[S.kit]}"><i style="background:${SK[S.skin]}"></i></div><div style="flex:1"><b>${POS[S.pos]} · ${S.age} р.</b><div class=mut><b style="color:${col(S.club)}">●</b> ${CL[S.club].n} · ${LG[S.lg].f} ${pos} місце</div><div class=mut>Сезон ${S.season} · €${S.wage}k/тиж · контракт ${S.yrs} р.</div></div><div class=ovr>${ovr()}</div></div>
<div class="mut" style="margin-top:10px">Мораль ${S.morale}</div><div class=bar><i style="width:${S.morale}%"></i></div><div class=mut style="margin-top:8px">Репутація ${S.rep} · Заощадження €${S.money}k · XP ${S.tp}</div></div>
${S.ev>=0?evC():fxC(f)}`}
function evC(){const e=EV[S.ev];return `<div class=card><b>Подія</b><p>${e.t}</p>${e.o.map((o,i)=>`<button class=btn onclick="pick(${i})">${o[0]}</button>`).join('')}</div>`}
function fxC(f){const o=CL[f.opp];return `<div class=card><div class=mut>${f.name}${f.t=='l'?(f.home?' · вдома':' · на виїзді'):''}</div><h2 style="margin:8px 0"><span style="color:${col(S.club)}">●</span> ${CL[S.club].n}<br><span style="color:${col(f.opp)}">●</span> ${o.n} <span class=mut>(сила ${o.s})</span></h2>
<button class="btn g" onclick="play()">⚽ Грати матч</button><button class=btn onclick="simM()">⏩ Симуляція (менше XP)</button></div>`}
function win(){const h=S.hist[S.hist.length-1];return `<h2>Сезон ${h.s} завершено</h2><div class=card>Ліга: <b>${h.pos} місце</b> · Кубок: ${h.cup} з 3 раундів<br>Ти: ${h.a} матчів, ${h.g} голів, ${h.as} передач · середня ${h.r}<br>Вік ${S.age} · рейтинг ${ovr()}${S.age>=31?'<br><span class=mut>Вік починає позначатись на швидкості</span>':''}</div>
<h3>Трансферне вікно</h3>${S.offers.map((o,i)=>`<div class=card><b style="color:${colN(LG[o.l].t[o.c].n)}">●</b> <b>${LG[o.l].t[o.c].n}</b> <span class=mut>${LG[o.l].f} ${LG[o.l].n} · сила ${o.s}${o.s>CL[S.club].s?' ↑':''}</span><div class=mut>€${o.w}k/тиж · ${o.y} р.</div><button class="btn b" style="margin:8px 0 0" onclick="sign(${i})">Підписати контракт</button></div>`).join('')||'<p class=mut>Пропозицій немає. Підвищ рейтинг і репутацію.</p>'}
<div class=card><b>${CL[S.club].n}</b><div class=mut>${S.yrs>0?`Контракт ще ${S.yrs} р.`:'Контракт завершився'}</div><button class="btn g" style="margin:8px 0 0" onclick="stay()">${S.yrs>0?'Залишитись':'Продовжити на 3 роки'}</button></div>`}
function tb(){const o=order();return `<h2>${LG[S.lg].f} ${LG[S.lg].n}</h2><div class=card><table><tr><th>#</th><th>Клуб</th><th>І</th><th>В</th><th>Н</th><th>П</th><th>±</th><th>О</th></tr>${o.map((i,k)=>{const t=S.tbl[i];return `<tr class="${i==S.club?'me':''}"><td>${k+1}</td><td><b style="color:${col(i)}">●</b> ${CL[i].n}</td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga}</td><td>${t.pt}</td></tr>`}).join('')}</table></div>
<div class=card>🏆 Кубок: ${S.cup.alive?`раунд ${S.cup.t+1} з 3`:S.cup.t>=3?'виграно!':`вибув (перемог: ${S.cup.t})`}</div>`}
function tr(){return `<h2>Тренування</h2><p class=mut>XP: <b style="color:var(--g)">${S.tp}</b> · рейтинг ${ovr()}. Вартість росте разом із рівнем.</p>${ST.map(([k,n,e])=>{const v=S.st[k],cost=Math.ceil(v*v/300);return `<div class=tr><span>${e}</span><div><b>${n}</b> ${v}<div class=bar><i style="width:${v}%"></i></div></div><span></span><button ${S.tp<cost||v>=99?'disabled':''} onclick="train('${k}')">+1<br><small>${cost} XP</small></button></div>`}).join('')}`}
function sts(){const t=S.tot;return `<h2>Статистика</h2><div class=card><div class="row sp"><span>Матчі</span><b>${t.a}</b></div><div class="row sp"><span>Голи</span><b>${t.g}</b></div><div class="row sp"><span>Передачі</span><b>${t.s}</b></div><div class="row sp"><span>Середня оцінка</span><b>${t.a?(t.r/t.a).toFixed(2):'—'}</b></div><div class="row sp"><span>Трофеї</span><b>${t.t} 🏆</b></div></div>
<h3>Сезони</h3>${S.hist.map(h=>`<div class=card><b>Сезон ${h.s} · ${h.c}</b><div class=mut>${h.pos} місце · ${h.a} матчів · ${h.g} г · ${h.as} п · ${h.r} · рейтинг ${h.o}</div></div>`).join('')||'<p class=mut>Поки що порожньо.</p>'}
<h3>Досягнення</h3>${ach()}<button class=btn onclick="menu()">Головне меню</button>`}
function post(){const s=L.st;app.innerHTML=`<div class=scr style="text-align:center"><div class=mut>${L.title}${L.sim?' · симуляція':''}</div><h2 style="margin-top:4px">${L.res}</h2><div class=score>${L.gf}:${L.ga}</div><div class=mut>${CL[S.club].n} — ${CL[L.opp].n}</div>
<div class=card style="margin-top:14px"><div class=mut>Оцінка гравця</div><div class=big style="color:${L.r>=7?'var(--g)':L.r>=5.5?'var(--b)':'var(--r)'}">${L.r}</div><div class="row sp" style="justify-content:space-around"><span>⚽ ${s.g}</span><span>🅰 ${s.a}</span><span>🎩 ${s.po}</span><span>🛡 ${s.tk}</span>${S.pos=='G'?`<span>🧤 ${s.sv}</span>`:''}</div></div>
<div class=card>+${L.xp} XP · мораль ${L.dm>=0?'+':''}${L.dm}${L.note?`<br>${L.note}`:''}</div>${S.phase=='window'?'<div class=card>🏁 Сезон завершено!</div>':''}<button class="btn g" onclick="tab='o';hub()">Далі</button></div>`}
