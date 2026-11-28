import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from './simulation.mjs';
import {saveProgress,loadProgress} from './progress-save.mjs';
import {craftState} from './crafting.mjs';
import {FURNITURE} from './crafting-config.mjs';
import {ACCESSORIES} from './forest-blobs.mjs';
import {SNACKS} from './cooking.mjs';
import {CLOTHING} from './living-config.mjs';
import {ADVENT_REWARDS,ADVENT_DOORS} from './advent-config.mjs';
import {adventToday,seasonDay,winterActive,canOpenDoor,openDoor,adventOpened,setAdventDev,setAdventTestDay,adventState,wreathHung,adventOpenCount,adventDoorState} from './advent.mjs';
const fresh=()=>createState({area:'sunny'});
const at=(m,d,h=12)=>new Date(2026,m,d,h).getTime();
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};

test('Datum: Türchen des Tages, danach Nachholzeit bis 6. Januar',()=>{
 assert.equal(seasonDay(at(10,30)),0);assert.equal(seasonDay(at(11,1)),1);assert.equal(seasonDay(at(11,9)),9);assert.equal(seasonDay(at(11,24)),24);
 assert.equal(seasonDay(at(11,26)),24);assert.equal(seasonDay(at(0,6)),24);assert.equal(seasonDay(at(0,7)),0);assert.equal(seasonDay(at(5,1)),0);
});
test('24 Geschenke, jedes Türchen im Bild; die doppelte 9 gehört zu Tag 9',()=>{
 assert.equal(ADVENT_REWARDS.length,24);for(let d=1;d<=24;d++)assert.ok(ADVENT_REWARDS.some(r=>r.day===d),'Tag '+d);
 assert.equal(ADVENT_DOORS.filter(x=>x.day===9).length,2);assert.equal(new Set(ADVENT_DOORS.map(x=>x.day)).size,24);
});
test('Nur das Türchen des Tages und verpasste gehen auf, zukünftige nicht; einmal offen bleibt offen',()=>{
 const s=fresh(),now=at(11,9);
 assert.equal(canOpenDoor(s,9,now),true);assert.equal(canOpenDoor(s,10,now),false);assert.equal(canOpenDoor(s,3,now),true);
 assert.equal(openDoor(s,10,now).reason,'early');
 const r=openDoor(s,9,now);assert.ok(r.ok);assert.equal(r.reward.day,9);assert.equal(s.inventory.storage.fishbite,5);
 assert.equal(openDoor(s,9,now).reason,'already');assert.equal(adventDoorState(s,9,now),'open');assert.equal(adventDoorState(s,10,now),'locked');assert.equal(adventDoorState(s,4,now),'missed');
 assert.equal(openDoor(s,2,now).ok,true);assert.equal(s.inventory.storage.blobcookie,5);
});
test('außerhalb der Saison ist der Kalender zu, mit Entwicklerschalter auf',()=>{
 const s=fresh(),now=at(5,15);
 assert.equal(openDoor(s,1,now).reason,'inactive');
 setAdventDev(s,'advent',true);setAdventTestDay(s,4);assert.equal(adventToday(s,now),4);assert.ok(openDoor(s,4,now).ok);assert.equal(openDoor(s,5,now).reason,'early');
 setAdventDev(s,'advent',false);assert.equal(adventToday(s,at(11,10)),0);
 setAdventDev(s,'advent',null);assert.equal(adventToday(s,at(11,10)),10);
});
test('Winterlook: automatisch im Advent, Schalter überstimmt, Einstellung schaltet ab',()=>{
 const s=fresh();assert.equal(winterActive(s,at(5,1)),false);assert.equal(winterActive(s,at(11,5)),true);
 setAdventDev(s,'winter',true);assert.equal(winterActive(s,at(5,1)),true);setAdventDev(s,'winter',false);assert.equal(winterActive(s,at(11,5)),false);
 setAdventDev(s,'winter',null);s.preferences={...(s.preferences??{}),winterOff:true};assert.equal(winterActive(s,at(11,5)),false);
});
test('alle 24 Geschenke kommen an',()=>{
 const s=fresh(),now=at(11,24);const coins0=s.inventory.coins??0;
 for(let d=1;d<=24;d++){const r=ADVENT_REWARDS[d-1],res=openDoor(s,d,now,r.type==='blob'?'moss':null);assert.ok(res.ok,'Tag '+d);}
 assert.equal(adventOpenCount(s),24);assert.ok(wreathHung(s));
 const c=craftState(s);for(const id of ['fairylights','candycane','snowglobe','giftpile','xmastree'])assert.equal(c.loose[id],1,id);
 for(const id of ['snowflakeclip','mistletoepin','xmassweater'])assert.ok(s.equipment.owned.includes(id),id);
 assert.equal(s.forestBlobs.accessoryInventory.antlers,1);assert.equal(s.forestBlobs.accessoryInventory.candyscarf,1);assert.equal(s.forestBlobs.accessoryInventory.snowcap,1);assert.equal(s.forestBlobs.accessoryInventory.bell,1);
 assert.equal(s.inventory.storage.blobbait,4);assert.equal(s.inventory.storage.lebkuchen,3);assert.equal(s.inventory.storage.blobcookie,15);assert.equal(s.inventory.storage.glowjam,1);assert.equal(s.inventory.storage.glitterbait,3);assert.equal(s.inventory.storage.starshard,1);
 assert.equal(s.inventory.coins-coins0,1000);assert.ok(s.forestBlobs.roster.some(b=>b.species==='moss'));
});
test('Wunsch-Blob braucht eine Auswahl',()=>{
 const s=fresh(),now=at(11,12);const r=openDoor(s,12,now);assert.equal(r.ok,false);assert.equal(r.needsChoice,true);assert.equal(adventOpened(s,12),false);
 const n=s.forestBlobs.roster.length;assert.ok(openDoor(s,12,now,'sand').ok);assert.equal(s.forestBlobs.roster.length,n+1);assert.equal(openDoor(s,13,now).reason,'early');
});
test('Weihnachtssachen sind im Spiel nirgends herstellbar',()=>{
 assert.ok(SNACKS.lebkuchen);import('./crafting-config.mjs').then(m=>{assert.equal(m.CRAFT_RECIPES.lebkuchen,undefined);assert.equal(m.CRAFT_RECIPES.xmassweater,undefined);assert.equal(m.CRAFT_RECIPES.snowflakeclip,undefined);});
 for(const id of ['fairylights','candycane','snowglobe','giftpile','xmastree'])assert.ok(FURNITURE[id],id);assert.ok(ACCESSORIES.antlers&&ACCESSORIES.candyscarf&&ACCESSORIES.snowcap);assert.ok(CLOTHING.xmassweater);
});
test('Spielstand: geöffnete Türchen und Schalter bleiben erhalten, alte Spielstände laden weiter',()=>{
 const st=storage(),s=fresh(),now=at(11,9);openDoor(s,1,now);openDoor(s,5,now);setAdventDev(s,'winter',true);setAdventTestDay(s,7);
 assert.equal(saveProgress(s,st),true);
 const t=fresh();assert.equal(loadProgress(t,st),true);
 assert.deepEqual(Object.keys(adventState(t).opened).sort(),['1','5']);assert.equal(adventState(t).dev.winter,true);assert.equal(adventState(t).dev.day,7);
 // Spielstand ohne Kalender-Feld (aus älterer Version)
 const key='blob-collector-saugersystem-v29',raw=JSON.parse(st.getItem(key));delete raw.advent;st.setItem(key,JSON.stringify(raw));
 const old=fresh();assert.equal(loadProgress(old,st),true);assert.equal(adventOpenCount(old),0);
});
test('kaputte Kalenderdaten im Spielstand werden ignoriert',()=>{
 const st=storage(),s=fresh();saveProgress(s,st);
 const key='blob-collector-saugersystem-v29',raw=JSON.parse(st.getItem(key));
 raw.advent={opened:{'3':'x','99':5,'abc':1,'7':123},dev:{advent:'ja',winter:7,day:'zzz'}};
 st.setItem(key,JSON.stringify(raw));const t=fresh();loadProgress(t,st);
 assert.deepEqual(Object.keys(adventState(t).opened),['7']);assert.equal(adventState(t).dev.advent,null);assert.equal(adventState(t).dev.winter,null);assert.equal(adventState(t).dev.day,1);
});
