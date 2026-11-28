// Jakob 28.11.: Adventskalender und Winterzeit – Logik ohne Oberfläche.
// Datum: 1.–24. Dezember öffnet sich jeweils das Türchen des Tages. Danach (25. Dezember bis 6. Januar) sind alle 24 Türchen
// zugänglich, damit verpasste nachgeholt werden können. Im Entwickler-Fenster lassen sich Winter und Kalender erzwingen oder ausschalten.
import {ADVENT_REWARDS,ADVENT_WINDOW} from './advent-config.mjs';
import './christmas-items.mjs';
import {addMaterial} from './inventory.mjs';
import {craftState} from './crafting.mjs';
import {addOwnedBlob} from './forest-blobs.mjs';
import {BLOB_SPECIES} from './forest-blob-config.mjs';
import {roundCoins} from './game-balance.mjs';

export const ADVENT_DAYS=ADVENT_WINDOW.lastDoor;
const dayKey=n=>Number.isInteger(n)&&n>=1&&n<=ADVENT_DAYS;
export function adventState(s){const a=s.advent??={opened:{},dev:{advent:null,winter:null,day:1}};a.opened??={};a.dev??={advent:null,winter:null,day:1};return a;}
/** Kalendertag der echten Uhr: 1–24 = Türchen des Tages, 24 = alle offen (25.12.–6.1.), 0 = außerhalb der Saison. */
export function seasonDay(now=Date.now()){
 const d=new Date(now),m=d.getMonth(),t=d.getDate();
 if(m===ADVENT_WINDOW.startMonth)return t>=ADVENT_WINDOW.startDay?Math.min(ADVENT_DAYS,t):0;
 if(m===ADVENT_WINDOW.catchUpMonth&&t<=ADVENT_WINDOW.catchUpDay)return ADVENT_DAYS;
 return 0;
}
/** Welches Türchen darf heute aufgehen (0 = Kalender gerade nicht aktiv)? Berücksichtigt den Entwicklerschalter. */
export function adventToday(s,now=Date.now()){
 const dev=adventState(s).dev;
 if(dev.advent===false)return 0;
 if(dev.advent===true)return Math.max(1,Math.min(ADVENT_DAYS,Math.floor(Number(dev.day))||1));
 return seasonDay(now);
}
export const adventActive=(s,now)=>adventToday(s,now)>0;
/** Winterlook: automatisch in der Adventszeit, sonst nur wenn im Entwicklerfenster angeschaltet. */
export function winterActive(s,now=Date.now()){
 const dev=adventState(s).dev;
 if(dev.winter===true)return true;
 if(dev.winter===false)return false;
 if(s.preferences?.winterOff)return false;
 return seasonDay(now)>0;
}
export const adventOpened=(s,n)=>Boolean(adventState(s).opened[n]);
export const adventOpenCount=s=>Object.keys(adventState(s).opened).length;
export const adventDoorState=(s,n,now)=>adventOpened(s,n)?'open':n===adventToday(s,now)?'today':n<adventToday(s,now)?'missed':'locked';
export const canOpenDoor=(s,n,now)=>dayKey(n)&&adventActive(s,now)&&!adventOpened(s,n)&&n<=adventToday(s,now);
export const rewardFor=n=>ADVENT_REWARDS.find(r=>r.day===n);
export const wreathHung=s=>Boolean(adventState(s).opened[1]);

function giveItem(s,id,n){addMaterial(s,id,n,'storage');}
function giveFurniture(s,id){const c=craftState(s);c.blueprints[id]=true;c.loose[id]=(c.loose[id]??0)+1;}
function giveClothing(s,id){const e=s.equipment;if(e&&!e.owned.includes(id))e.owned.push(id);}
function giveBlobAccessory(s,id){const f=s.forestBlobs;if(f)f.accessoryInventory[id]=(f.accessoryInventory[id]??0)+1;}
/** Gibt das Geschenk. Gibt false zurück, wenn es nicht ging (z. B. Wunsch-Blob ohne Art). */
function grant(s,r,choice){
 if(r.type==='item')giveItem(s,r.id,r.n);
 else if(r.type==='coins')s.inventory.coins=roundCoins((s.inventory.coins??0)+r.n);
 else if(r.type==='furniture')giveFurniture(s,r.id);
 else if(r.type==='clothing')giveClothing(s,r.id);
 else if(r.type==='blobAccessory')giveBlobAccessory(s,r.id);
 else if(r.type==='blob'){if(!BLOB_SPECIES[choice]||!addOwnedBlob(s,choice,1))return false;}
 /* wreath: hängt automatisch an der Haustür, sobald das Türchen offen ist */
 return true;
}
/** Türchen n öffnen. Antwort: {ok,reward} oder {ok:false,reason,needsChoice?}. */
export function openDoor(s,n,now=Date.now(),choice=null){
 if(!dayKey(n))return {ok:false,reason:'invalid'};
 if(adventOpened(s,n))return {ok:false,reason:'already'};
 if(!adventActive(s,now))return {ok:false,reason:'inactive'};
 if(n>adventToday(s,now))return {ok:false,reason:'early',today:adventToday(s,now)};
 const r=rewardFor(n);if(!r)return {ok:false,reason:'invalid'};
 if(r.type==='blob'&&!BLOB_SPECIES[choice])return {ok:false,reason:'choice',needsChoice:true};
 if(!grant(s,r,choice))return {ok:false,reason:'failed'};
 const a=adventState(s);a.opened[n]=now;if(r.type==='blob')(a.choices??={})[n]=choice;s.events?.push('caught');
 return {ok:true,reward:{...r,choice}};
}
/** Entwicklerschalter: 'advent' oder 'winter' auf true (an), false (aus) oder null (automatisch nach Datum). */
export function setAdventDev(s,key,value){const d=adventState(s).dev;d[key]=value===true?true:value===false?false:null;return d[key];}
export function setAdventTestDay(s,day){const d=adventState(s).dev;d.day=Math.max(1,Math.min(ADVENT_DAYS,Math.floor(Number(day))||1));return d.day;}
export function resetAdvent(s){adventState(s).opened={};}

export const adventSnapshot=s=>{const a=adventState(s);return {opened:{...a.opened},choices:{...(a.choices??{})},dev:{...a.dev}};};
export function restoreAdvent(s,data){
 const opened={};
 if(data&&typeof data==='object'&&data.opened&&typeof data.opened==='object')for(const [k,v] of Object.entries(data.opened)){const n=Number(k);if(dayKey(n)&&Number.isFinite(Number(v)))opened[n]=Number(v);}
 const dev=data?.dev&&typeof data.dev==='object'?data.dev:{};
 const flag=v=>v===true?true:v===false?false:null;
 const choices={};if(data?.choices&&typeof data.choices==='object')for(const [k,v] of Object.entries(data.choices)){const n=Number(k);if(opened[n]&&typeof v==='string'&&BLOB_SPECIES[v])choices[n]=v;}
 s.advent={opened,choices,dev:{advent:flag(dev.advent),winter:flag(dev.winter),day:Math.max(1,Math.min(ADVENT_DAYS,Math.floor(Number(dev.day))||1))}};
}
