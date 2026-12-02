import test from 'node:test';
import assert from 'node:assert/strict';
import {createState} from './simulation.mjs';
import {advanceForestBlobs} from './forest-blobs.mjs';
import {sunnyHeight} from './sunny-area.mjs';
const run=(counts,seconds,sandEvery=0)=>{
 const s=createState({area:'sunny'});s.roundActive=true;s.player.x=58;s.player.z=0;s.player.y=sunnyHeight(58,0);
 s.forestBlobs.wildCount={...counts};const seen=new Set(),c={sand:0,tide:0};
 for(let t=0;t<seconds;t++){s.time+=1;s.round??={day:1};advanceForestBlobs(s,{id:'ground'},false,1,null);
  for(const b of s.forestBlobs.wild){if(!seen.has(b.id)){seen.add(b.id);if(c[b.species]!==undefined)c[b.species]++;}
   if(b.species==='sand'&&sandEvery&&s.time%sandEvery===0)b.status='gone';if(b.species==='tide'&&s.time%60===0)b.status='gone';}
  s.forestBlobs.wild=s.forestBlobs.wild.filter(b=>b.status!=='gone');}
 return c;
};
test('Strand: fehlt eine Art, kommt sie zuerst – auch wenn die andere bisher seltener war',()=>{
 for(const sandEvery of [0,15]){const c=run({sand:3,tide:12},6000,sandEvery);assert.ok(c.tide>=4,`Gezeitenblobs: ${JSON.stringify(c)}`);assert.ok(c.tide>=c.sand*.3,`Verhältnis: ${JSON.stringify(c)}`);}
});
test('Strand: ohne Vorgeschichte erscheinen beide Arten etwa gleich oft',()=>{
 const c=run({},6000,60);assert.ok(c.tide>=c.sand*.6&&c.sand>=c.tide*.6,JSON.stringify(c));
});
