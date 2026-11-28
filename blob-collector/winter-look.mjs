// Jakob 28.11.: Winterlook – Schnee auf dem Boden und auf allem, was oben flach ist, dazu leichter Schneefall und ein kühler Schimmer.
// Das Spiel selbst bleibt unverändert: die Farben werden nur umgefärbt, die Originalfarben merkt sich dieses Modul und stellt sie
// beim Ausschalten genau wieder her. Läuft nur in der Adventszeit (1.12.–6.1.), im Entwicklerfenster erzwingbar, in den Einstellungen abschaltbar.
import * as T from './vendor/three.module.js';
import {winterActive} from './advent.mjs';
const SNOW=new T.Color('#e2ecff'),FLAKES=900,BOX=34,HEIGHT=13;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export class WinterLook{
 constructor({scene,roots,exclude=[]}){
  this.scene=scene;this.roots=roots;this.exclude=exclude;this.on=false;this.orig=new Map();this.queue=[];this.scanAt=0;this.last=performance.now();
  this.tint=document.getElementById('winter-tint')??(()=>{const d=document.createElement('div');d.id='winter-tint';(document.getElementById('game')??document.body).prepend(d);return d;})();
  this.fall=document.getElementById('winter-snow')??(()=>{const d=document.createElement('div');d.id='winter-snow';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i><i></i>';(document.getElementById('game')??document.body).prepend(d);return d;})();
  const pos=new Float32Array(FLAKES*3);for(let i=0;i<FLAKES;i++){pos[i*3]=(Math.random()-.5)*BOX;pos[i*3+1]=Math.random()*HEIGHT;pos[i*3+2]=(Math.random()-.5)*BOX;}
  this.geo=new T.BufferGeometry();this.geo.setAttribute('position',new T.BufferAttribute(pos,3));
  this.flakes=new T.Points(this.geo,new T.PointsMaterial({color:'#ffffff',size:.2,transparent:true,opacity:.95,depthWrite:false,sizeAttenuation:true}));this.flakes.frustumCulled=false;this.flakes.visible=false;scene.add(this.flakes);
 }
 skip(mesh){for(let o=mesh;o;o=o.parent)if(this.exclude.includes(o))return true;return false;}
 collect(){
  for(const root of this.roots)root?.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;const g=o.geometry,c=g?.attributes?.color,n=g?.attributes?.normal;
   if(!c||!n||this.orig.has(g)||this.queue.some(q=>q.geometry===g)||this.skip(o))return;this.queue.push(o);});
 }
 recolor(mesh){
  const g=mesh.geometry,c=g.attributes.color,n=g.attributes.normal,p=g.attributes.position;
  this.orig.set(g,new c.array.constructor(c.array));
  const ground=mesh.position.y===0&&p.count>400,col=new T.Color();
  for(let i=0;i<c.count;i++){
   const up=n.getY(i),x=p.getX(i)+mesh.position.x,z=p.getZ(i)+mesh.position.z;let k=0;
   if(ground){const noise=(Math.sin(x*.55)+Math.sin(z*.47+1.3)+Math.sin((x+z)*.31)+Math.cos(x*1.3)*.5+Math.sin(z*1.7)*.5+3)/6;k=smooth(.34,.52,noise)*.96;}
   else if(up>.25)k=Math.min(.92,(up-.12)*1.35);
   if(k<=0)continue;col.setRGB(c.getX(i),c.getY(i),c.getZ(i));col.lerp(SNOW,k);c.setXYZ(i,col.r,col.g,col.b);
  }
  c.needsUpdate=true;
 }
 start(){this.on=true;this.collect();this.tint.classList.add('on');this.fall.classList.add('on');}
 stop(){
  this.on=false;this.queue.length=0;
  for(const [g,arr] of this.orig){const c=g.attributes.color;if(c){c.array.set(arr);c.needsUpdate=true;}}
  this.orig.clear();this.flakes.visible=false;this.tint.classList.remove('on');this.fall.classList.remove('on');
 }
 update(s,now=Date.now()){
  const t=performance.now(),dt=Math.min(.1,(t-this.last)/1000);this.last=t;
  const want=winterActive(s,now);
  if(want!==this.on){if(want)this.start();else this.stop();}
  if(!this.on)return;
  /* Umfärben in kleinen Portionen, damit kein Bild hängt; später entstandene Teile werden nachträglich erfasst */
  for(let i=0;i<40&&this.queue.length;i++)this.recolor(this.queue.shift());
  if(!this.queue.length&&t-this.scanAt>4000){this.scanAt=t;this.collect();}
  /* Schneefall um die Figur, nur draußen */
  const outside=!s.home?.interior&&!s.nursery?.interior&&!s.cave?.interior&&!s.testWorld?.enabled&&s.area==='sunny';
  this.fall.classList.toggle('on',outside);this.flakes.visible=outside;if(!outside)return;
  const p=s.player,a=this.geo.attributes.position;this.flakes.position.set(p.x,p.y??0,p.z);
  for(let i=0;i<FLAKES;i++){let y=a.getY(i)-dt*1.15;if(y<0)y+=HEIGHT;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(t/1100+i*1.7)*dt*.35);}
  a.needsUpdate=true;
 }
}
