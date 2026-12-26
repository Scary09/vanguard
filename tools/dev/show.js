// dev only: plays the big scenes in real time, one button each, over and over. await show(n)
window.show=async(start=0)=>{
const D=await import('/src/data.js'),FN=await import('/src/finale.js'),g=game,wait=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(f,me,max=90000)=>{const t=performance.now();while(!f()&&me===id&&performance.now()-t<max)await wait(120)};
const fly=k=>async me=>{const [w,i]=k==='pickup'?['mars',1]:k==='collapse'?['phobos',2]:['neptune',g.hub.nodes.find(n=>n.p.id==='neptune').p.missions.findIndex(m=>m.kind==='space')];raid(w,i);const c=g.combat;await wait(1200);if(me!==id)return;c.win(k);await until(()=>c.cine,me);await until(()=>g.combat!==c||c.cine?.t>c.cine?.dur-.3,me)};
const kill=(k,w,i)=>async me=>{const c=window[k](w,i);await wait(1500);if(me!==id)return;fire();await until(()=>!c.killing,me)};
const ship=(w,i)=>async me=>{g.save.miller=true;const c=boss(w,i);await wait(1500);if(me!==id)return;c.boss.phase=2;c.boss.reactor.invuln=false;c.damage(c.boss.reactor,1e7,true);await until(()=>!c.killing,me)};
const story=a=>async me=>{const c=await tale(a,[],1,true);if(c.focus)await until(()=>!c.focus?.cam,me)};
const land=async me=>{raid('neptune',g.hub.nodes.find(n=>n.p.id==='neptune').p.missions.findIndex(m=>m.kind==='space'));const c=g.combat,p=c.p,V=p.pos.constructor;p.hull*=.4;p.landCd=0;for(let k=0;k<400&&!(p.land>0);k++){p.pos.copy(c.gate||c.carrier.pos.clone().add(new V(0,118,-660))).add(new V(0,0,-20));g.step(1/60)}await until(()=>!(p.land>0),me)};
const bar=async me=>{ace('mars',2);await wait(1000);await until(()=>false,me,20000)};
const L=[['Ace death',kill('ace','mars',2)],['Base falls',kill('base','mars',2)],['Mothership',ship('saturn',0)],['Tyrant',ship('mars',3)],['Pickup',fly('pickup')],['Victory flight',fly('fly')],['Moon escape',fly('collapse')],['Landing',land],['Reyes saves you',story('wedge')],['The last lifter',story('lastlift')],['Halberd',story('tyrant')],['Boss bar',bar]];
let id=0,box=document.getElementById('showbar');box?.remove();box=document.createElement('div');box.id='showbar';box.style.cssText='position:fixed;right:10px;top:70px;z-index:99999;display:flex;flex-direction:column;gap:4px;font:600 14px "Saira Semi Condensed",sans-serif';
const go=async n=>{const me=++id;[...box.children].forEach((b,i)=>b.style.borderColor=i===n?'#ff9b3d':'#ffffff33');await wait(60);g.hub.flash=0;try{await L[n][1](me)}catch(e){console.error(e)}await wait(2500);if(me===id)go(n)};
L.forEach(([t],n)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='padding:6px 12px;background:#14181bdd;color:#fff;border:1px solid #ffffff33;cursor:pointer;text-align:left';b.onclick=()=>go(n);box.append(b)});document.body.append(box);window.showgo=go;go(start)};
