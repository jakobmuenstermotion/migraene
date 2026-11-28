// Jakob 28.11.: Adventskalender – Oberfläche. Der Kalender hängt als Bild an der Wand im Haus; ein Knopf in der Nähe öffnet ihn
// in groß. Auf dem großen Bild sitzen die 24 Türchen auf ihren Zahlen. Am richtigen Tag auf die richtige Zahl tippen: die Tür
// schwingt auf, das Geschenk wird gezeigt und liegt sofort bereit. Geöffnete Türchen bleiben offen (steht im Spielstand).
import {ADVENT_DOORS,ADVENT_IMAGE,ADVENT_WALL} from './advent-config.mjs';
import {ADVENT_DAYS,adventToday,adventActive,adventDoorState,canOpenDoor,openDoor,adventOpenCount,rewardFor,adventState} from './advent.mjs';
import {itemArtwork} from './item-art.mjs';
import {craftArtwork} from './crafting-view.mjs';
import {clothingArtwork} from './gear-ui.mjs';
import {accessoryArt} from './blob-accessory-art.mjs';
import {paintedFurniture} from './painted-extras.mjs';
import {BLOB_SPECIES} from './forest-blob-config.mjs';
import {inHome} from './home-space.mjs';
const GIFT='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="26" width="44" height="30" rx="4" fill="#c0392b"/><rect x="28" y="26" width="8" height="30" fill="#f4d35e"/><rect x="8" y="18" width="48" height="12" rx="4" fill="#d24a3a" stroke="#00000022"/><rect x="28" y="18" width="8" height="12" fill="#f4d35e"/><path d="M32 18q-12-14-18-6t18 6zM32 18q12-14 18-6t-18 6z" fill="#f4d35e"/></svg>';
const COIN='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="24" fill="#b8860b"/><circle cx="32" cy="31" r="24" fill="#f4c542" stroke="#b8860b" stroke-width="3"/><circle cx="32" cy="31" r="16" fill="none" stroke="#c8962a" stroke-width="2.5"/><path d="M32 20l3 8h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#fff0a0" stroke="#c8962a" stroke-width="1"/></svg>';
const blobArt=species=>{const c=BLOB_SPECIES[species]?.color??'#8fcf7a',d=BLOB_SPECIES[species]?.dark??'#4a7a3a';return `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="57" rx="22" ry="4" fill="#0002"/><path d="M9 46C5 14 59 6 57 41q2 16-25 16Q8 59 9 46z" fill="${c}" stroke="${d}" stroke-width="2.5"/><circle cx="23" cy="36" r="3.6" fill="#223"/><circle cx="41" cy="36" r="3.6" fill="#223"/><circle cx="24.2" cy="34.8" r="1.2" fill="#fff"/><circle cx="42.2" cy="34.8" r="1.2" fill="#fff"/><ellipse cx="17" cy="43" rx="4" ry="2.4" fill="#ff9fb4" opacity=".7"/><ellipse cx="47" cy="43" rx="4" ry="2.4" fill="#ff9fb4" opacity=".7"/><path d="M28 43q4 3 8 0" fill="none" stroke="#223" stroke-width="2" stroke-linecap="round"/></svg>`;};
export function adventRewardArt(r){
 try{
  if(r.type==='coins')return COIN;
  if(r.type==='item')return itemArtwork(r.id)||GIFT;
  if(r.type==='furniture')return craftArtwork(r.id)||GIFT;
  if(r.type==='clothing')return clothingArtwork(r.id)||GIFT;
  if(r.type==='blobAccessory')return accessoryArt(r.id)||GIFT;
  if(r.type==='wreath')return paintedFurniture('doorwreath')||GIFT;
  if(r.type==='blob')return blobArt(r.choice);
 }catch{}
 return GIFT;
}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export function bindAdvent({getState,onSave,onPause}){
 const game=document.getElementById('game')??document.body;
 const near=document.createElement('button');near.id='advent-open';near.type='button';near.hidden=true;near.setAttribute('aria-label','Adventskalender öffnen');near.innerHTML=GIFT+'<i hidden></i>';game.append(near);
 const panel=document.createElement('section');panel.id='advent-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Adventskalender');
 panel.innerHTML='<div class="adv-top"><strong>🎄 Adventskalender</strong><span class="adv-count"></span><button id="advent-close" class="adv-close" type="button" aria-label="Schließen">×</button></div><div class="adv-stage"><img alt="Adventskalender-Bild mit 24 Türchen" draggable="false"></div><p class="adv-hint" role="status"></p><div class="adv-reward" hidden></div><div class="adv-choice" hidden></div>';
 game.append(panel);
 const stage=panel.querySelector('.adv-stage'),img=stage.querySelector('img'),hint=panel.querySelector('.adv-hint'),count=panel.querySelector('.adv-count'),rewardBox=panel.querySelector('.adv-reward'),choiceBox=panel.querySelector('.adv-choice');
 img.src=ADVENT_IMAGE.src;
 const k=n=>`calc(var(--k)*${n}px)`;
 const doors=ADVENT_DOORS.map((d,i)=>{
  const b=document.createElement('button');b.type='button';b.className='adv-door';b.dataset.day=String(d.day);b.dataset.index=String(i);b.setAttribute('aria-label','Türchen '+d.day);
  const left=d.x-d.w/2,top=d.y-d.h/2;Object.assign(b.style,{left:k(left),top:k(top),width:k(d.w),height:k(d.h)});
  b.innerHTML=`<span class="adv-in"></span><span class="adv-flap" style="background-image:url('${ADVENT_IMAGE.src}');background-size:${k(ADVENT_IMAGE.width)} ${k(ADVENT_IMAGE.height)};background-position:${k(-left)} ${k(-top)}"></span>`;
  stage.append(b);return b;});
 let shownOnce=false,busy=false,choiceDay=0,choiceSpecies=null;
 const isOpen=()=>!panel.hidden;
 function layout(){
  const vw=innerWidth,vh=innerHeight,top=panel.querySelector('.adv-top').offsetHeight,h=hint.offsetHeight+22,availH=Math.max(200,vh-top-h-8),W=Math.max(180,Math.min(vw-16,availH*ADVENT_IMAGE.width/ADVENT_IMAGE.height));
  stage.style.width=W+'px';stage.style.height=W*ADVENT_IMAGE.height/ADVENT_IMAGE.width+'px';stage.style.setProperty('--k',String(W/ADVENT_IMAGE.width));
 }
 const dateText=()=>{const s=getState(),t=adventToday(s),d=new Date();return d.getMonth()===11&&d.getDate()<=24?`Heute ist der ${d.getDate()}. Dezember`:adventState(s).dev.advent===true?`Testtag ${t}`:'Die Adventszeit ist vorbei – verpasste Türchen kannst du noch öffnen';};
 function refresh(){
  const s=getState(),now=Date.now(),t=adventToday(s,now);
  for(const [i,d] of ADVENT_DOORS.entries()){const b=doors[i],st=adventDoorState(s,d.day,now);b.dataset.state=st;
   const inn=b.querySelector('.adv-in');if(st==='open'&&!inn.firstChild){const r=rewardFor(d.day);inn.innerHTML=r?adventRewardArt({...r,choice:adventState(s).choices?.[d.day]}):'';}}
  count.textContent=adventOpenCount(s)+' / '+ADVENT_DAYS;
  const free=Array.from({length:t},(_,i)=>i+1).filter(n=>canOpenDoor(s,n,now));
  hint.textContent=!adventActive(s,now)?'Der Kalender ruht gerade.':adventOpenCount(s)>=ADVENT_DAYS?'Alle Türchen sind offen – frohe Weihnachten! 🎄':free.length?`${dateText()} – tippe auf ein leuchtendes Türchen.`:`${dateText()}. Das nächste Türchen geht morgen auf.`;
 }
 function sparks(box){for(let i=0;i<16;i++){const sp=document.createElement('i');sp.className='adv-spark';const a=Math.random()*Math.PI*2,r=90+Math.random()*90;sp.style.cssText=`left:${46+Math.random()*8}%;top:${22+Math.random()*10}%;--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r-30}px;animation-delay:${.1+Math.random()*.5}s`;box.append(sp);}}
 function showReward(r,{replay=false}={}){
  rewardBox.innerHTML=`<div class="adv-card" role="alertdialog" aria-label="Geschenk"><div class="adv-rays"></div><div class="adv-day">${replay?'Türchen '+r.day+' · schon geöffnet':'Türchen '+r.day}</div><div class="adv-icon">${adventRewardArt(r)}</div><h3>${esc(r.name)}</h3><p>${esc(r.text??'')}</p><button type="button" class="adv-thanks">${replay?'Schließen':'Danke!'}</button></div>`;
  rewardBox.hidden=false;if(!replay)sparks(rewardBox.querySelector('.adv-card'));
  rewardBox.querySelector('.adv-thanks').focus?.({preventScroll:true});
 }
 function doOpen(day,choice=null){
  if(busy)return;const s=getState();
  const res=openDoor(s,day,Date.now(),choice);
  if(!res.ok){if(res.needsChoice)askChoice(day);return;}
  busy=true;
  onSave?.();
  const group=doors.filter(b=>b.dataset.day===String(day));
  for(const b of group)b.classList.add('opening');
  setTimeout(()=>{for(const b of group)b.classList.remove('opening');refresh();busy=false;showReward(res.reward);},760);
 }
 function askChoice(day){
  choiceDay=day;choiceSpecies=null;
  choiceBox.innerHTML=`<div class="adv-card" role="dialog" aria-label="Blob auswählen"><div class="adv-day">Türchen ${day} · Wunsch-Blob</div><h3>Welcher Blob soll bei dir einziehen?</h3><div class="adv-pick">${Object.entries(BLOB_SPECIES).map(([id,a])=>`<button type="button" data-species="${id}" aria-pressed="false"><i style="background:${a.color};border-color:${a.dark}"></i>${esc(a.name)}</button>`).join('')}</div><div class="adv-choice-actions"><button type="button" class="adv-cancel">Zurück</button><button type="button" class="adv-take" disabled>Diesen Blob nehmen</button></div></div>`;
  choiceBox.hidden=false;
 }
 choiceBox.addEventListener('click',e=>{
  const sp=e.target.closest('[data-species]');
  if(sp){choiceSpecies=sp.dataset.species;for(const b of choiceBox.querySelectorAll('[data-species]'))b.setAttribute('aria-pressed',String(b===sp));choiceBox.querySelector('.adv-take').disabled=false;return;}
  if(e.target.closest('.adv-cancel')){choiceBox.hidden=true;return;}
  if(e.target.closest('.adv-take')&&choiceSpecies){choiceBox.hidden=true;doOpen(choiceDay,choiceSpecies);}
 });
 rewardBox.addEventListener('click',e=>{if(e.target.closest('.adv-thanks')||e.target===rewardBox)rewardBox.hidden=true;});
 stage.addEventListener('click',e=>{
  const b=e.target.closest('.adv-door');if(!b||busy)return;
  const s=getState(),day=Number(b.dataset.day),now=Date.now();
  if(adventDoorState(s,day,now)==='open'){const r=rewardFor(day);if(r)showReward({...r,choice:adventState(s).choices?.[day]},{replay:true});return;}
  if(canOpenDoor(s,day,now)){doOpen(day);return;}
  for(const x of doors.filter(d=>d.dataset.day===String(day))){x.classList.remove('nope');void x.offsetWidth;x.classList.add('nope');}
  hint.textContent=adventActive(s,now)?`Türchen ${day} geht erst am ${day}. Dezember auf.`:'Der Kalender ruht gerade.';
 });
 function open(){if(isOpen())return;panel.hidden=false;onPause?.();layout();refresh();shownOnce=true;panel.querySelector('#advent-close').focus?.({preventScroll:true});}
 function close(){panel.hidden=true;rewardBox.hidden=true;choiceBox.hidden=true;busy=false;document.getElementById('world')?.focus({preventScroll:true});}
 panel.querySelector('#advent-close').addEventListener('click',close);
 near.addEventListener('click',open);
 addEventListener('resize',()=>{if(isOpen())layout();});
 addEventListener('keydown',e=>{if(e.code==='Escape'&&isOpen()){if(!rewardBox.hidden)rewardBox.hidden=true;else if(!choiceBox.hidden)choiceBox.hidden=true;else close();}});
 return {
  open,close,isOpen,
  /** Pro Bild: Knopf zeigen, wenn die Figur im Haus am Kalender steht. */
  update(){
   const s=getState(),p=s.player,show=!isOpen()&&inHome(s)&&adventActive(s)&&Math.hypot(p.x-ADVENT_WALL.x,p.z-ADVENT_WALL.z)<ADVENT_WALL.reach;
   if(near.hidden===show)near.hidden=!show;
   if(show){const t=adventToday(s),n=Array.from({length:t},(_,i)=>i+1).filter(d=>canOpenDoor(s,d)).length,badge=near.querySelector('i');badge.hidden=!n;badge.textContent=String(n);}
  }
 };
}
