/* game.js — запуск, керування (дотик + клавіатура + миша), звук, налаштування */
let CFG={snd:1,len:9};try{Object.assign(CFG,JSON.parse(localStorage.getItem('kar_cfg')))}catch(e){}
const sv=()=>{try{localStorage.setItem('kar_cfg',JSON.stringify(CFG))}catch(e){}};
let AC;
function snd(k){if(!CFG.snd)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.frequency.value={k:300,g:660,w:880}[k]||400;o.type=k=='g'?'triangle':'square';g.gain.value=.05;o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+(k=='g'?.5:.12))}catch(e){}}
const vib=p=>{try{if(CFG.snd&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
function cfgS(){app.innerHTML=`<div class=scr><h2>Налаштування</h2><button class=btn onclick="CFG.snd^=1;sv();cfgS()">🔊 Звук і вібрація: ${CFG.snd?'увімкнено':'вимкнено'}</button>
<h3>Тривалість матчу (ключових моментів)</h3><div class=grid2>${[[6,'Швидкий · 6'],[9,'Стандарт · 9'],[12,'Довгий · 12']].map(a=>`<button class="chip ${CFG.len==a[0]?'on':''}" onclick="CFG.len=${a[0]};sv();cfgS()">${a[1]}</button>`).join('')}</div>
<p class=mut>Гра показує лише епізоди твоєї ролі: нападник — атаки, захисник і воротар — оборона, півзахисник — і те, й інше. Решту часу розігрує симуляція.</p>
<h3>Керування на ПК</h3><p class=mut>WASD або стрілки — рух · Пробіл / X — удар (без м'яча — ривок для відбору) · Z — пас · P — пауза. Мишка: ЛКМ — удар, ПКМ — пас.</p><button class=btn onclick="menu()">Назад</button><div class=mut style="text-align:center">Версія ${VER}</div></div>`}
function ach(){const t=S.tot,o=ovr(),aw=S.awards||[],ball=aw.some(a=>a.ball&&a.ball.isUser),boot=aw.some(a=>a.boot&&a.boot.isUser),gk=aw.some(a=>a.gk&&a.gk.isUser);
const A=[['⚽','Перший гол',t.g>=1],['🔥','10 голів',t.g>=10],['💯','50 голів',t.g>=50],['🎩','Хет-трик у матчі',t.h>0],['📅','25 матчів',t.a>=25],['⭐','Оцінка 9+',(t.b||0)>=9],['🏆','Перший трофей',t.t>=1],['📈','Рейтинг 70+',o>=70],['👑','Рейтинг 85+',o>=85],['🥇','Золотий м\'яч',ball],['👟','Золота бутса',boot],['🧤','Найкращий воротар',gk],['💶','€2000k на рахунку',S.money>=2000],['🎯','5 цілей виконано',(t.gd||0)>=5],['🌍','Перший виклик в збірну',S.nat&&(S.nat.called||0)>=1],['🇺🇳','10 матчів за збірну',S.nat&&S.nat.caps>=10],['🥅','Гол за збірну',S.nat&&S.nat.g>=1]];
return `<div class=grid2>${A.map(a=>`<div class=card style="margin:0;opacity:${a[2]?1:.35}">${a[0]} ${a[1]}</div>`).join('')}</div>`}
function bind(){const jb=$('#jb'),jk=$('#jk'),cv=$('#cv');let id=null;
const jm=e=>{const r=jb.getBoundingClientRect(),h=r.width/2,mx=h*.9;let dx=e.clientX-r.left-h,dy=e.clientY-r.top-h;const d=Math.hypot(dx,dy);if(d>mx){dx*=mx/d;dy*=mx/d}joy.x=dx/mx;joy.y=dy/mx;jk.style.transform=`translate(${dx}px,${dy}px)`};
jb.onpointerdown=e=>{id=e.pointerId;jb.setPointerCapture(id);jm(e)};jb.onpointermove=e=>{if(e.pointerId==id)jm(e)};
jb.onpointerup=jb.onpointercancel=()=>{id=null;joy.x=joy.y=0;jk.style.transform=''};
$('#bs').onpointerdown=()=>act='s';$('#bp').onpointerdown=()=>act='p';
cv.onpointerdown=e=>{if(e.pointerType=='mouse')act=e.button==2?'p':'s'};cv.oncontextmenu=e=>e.preventDefault();joy.x=joy.y=0}
const keys={};
function kj(){if(!M)return;const x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),d=Math.hypot(x,y)||1;joy.x=x/d;joy.y=y/d}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(M&&[' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys[k]=1;if(M&&(k==' '||k=='x'))act='s';if(M&&k=='z')act='p';if(k=='p'&&M&&!e.repeat)pz();kj()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0;kj()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;joy.x=joy.y=0});
addEventListener('resize',()=>fit());
menu();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
