// Jakob 28.11.: Weihnachtsdeko im Wald – nur sichtbar, solange der Winterlook an ist. Rein zur Zierde: nichts davon ist im Weg oder anfassbar.
// Lichterketten um die Baumstämme, rote Schleifen, Geschenkpäckchen am Wegrand und ein kleiner geschmückter Tannenbaum auf der Lichtung.
import * as T from './vendor/three.module.js';
import {SUNNY,sunnyHeight} from './sunny-area.mjs';
import {ScenicBatch} from './scenic-geometry.mjs';
import {winterActive} from './advent.mjs';
const COLORS=['#ff5a4a','#ffd24a','#5ab8ff','#ff7ac8','#7aff9a'];
const GIFTS=[[-13.4,-9.8,.42,'#c0392b'],[-8.0,-10.2,.36,'#3f7fb0'],[-19.2,-2.6,.4,'#2f8a5a'],[6.2,-4.6,.38,'#8a4aa8'],[-6.5,6.5,.44,'#c0392b'],[11.5,3,.36,'#3f7fb0'],[-1.4,13,.4,'#2f8a5a']];
export class ForestDeco{
 constructor(scene){
  this.root=new T.Group();this.root.visible=false;scene.add(this.root);
  const trees=SUNNY.trees.filter(([x,z])=>Math.hypot(x+10,z+10)<48).slice(0,30);
  const N=trees.length*16;this.bulbs=new T.InstancedMesh(new T.SphereGeometry(.075,6,5),new T.MeshBasicMaterial({color:'#ffffff'}),N);
  this.bulbs.instanceMatrix.setUsage(T.DynamicDrawUsage);this.bulbs.frustumCulled=false;this.meta=[];this.dummy=new T.Object3D();const col=new T.Color();let i=0;
  for(const [x,z,size] of trees){const y0=sunnyHeight(x,z);for(let k=0;k<16;k++){const a=k/16*Math.PI*4+x,h=.9+k/16*2.6*size,r=(.34+.05*Math.sin(k))*size;this.meta.push({x:x+Math.cos(a)*r,y:y0+h,z:z+Math.sin(a)*r,phase:k*.9+x});this.bulbs.setColorAt(i,col.set(COLORS[(k+i)%COLORS.length]));i++;}}
  this.root.add(this.bulbs);
  const b=new ScenicBatch(),box=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,8,6),cone=new T.ConeGeometry(1,1,10),cyl=new T.CylinderGeometry(1,1,1,8);
  for(const [x,z,size] of trees.filter((_,j)=>j%3===0)){const y=sunnyHeight(x,z)+1.25;b.add(cyl,'#d23b3b',x,y,z,.38*size,.1,.38*size);for(const s of [-1,1])b.add(ball,'#d23b3b',x+s*.16*size,y+.08,z+.36*size,.12,.08,.06,0,0,s*.4);b.add(ball,'#a82b2b',x,y+.08,z+.37*size,.05,.05,.05);}
  for(const [x,z,s,c] of GIFTS){const y=sunnyHeight(x,z);b.add(box,c,x,y+s/2,z,s,s,s,0,x,0);b.add(box,'#f4d35e',x,y+s/2,z,s*1.02,s*1.02,s*.16,0,x,0);b.add(box,'#f4d35e',x,y+s/2,z,s*.16,s*1.02,s*1.02,0,x,0);b.add(ball,'#f4d35e',x,y+s+.04,z,s*.2,s*.12,s*.2);}
  // kleiner geschmückter Tannenbaum auf der Lichtung
  const tx=-1.5,tz=-8,ty=sunnyHeight(tx,tz);b.add(cyl,'#7a5634',tx,ty+.2,tz,.12,.4,.12);for(const [y,r,h,c] of [[.35,.8,1,'#2c7344'],[.95,.62,.9,'#2f7a46'],[1.5,.44,.8,'#34854d']])b.add(cone,c,tx,ty+y+h/2,tz,r,h,r);
  for(let k=0;k<9;k++){const a=k*2.3,t=k/9;b.add(ball,COLORS[k%COLORS.length],tx+Math.cos(a)*(.7-t*.45),ty+.6+t*1.4,tz+Math.sin(a)*(.7-t*.45),.07,.07,.07);}b.add(ball,'#ffe08a',tx,ty+2.38,tz,.13,.13,.06);
  b.finish(this.root);box.dispose();
 }
 update(s,now=performance.now()){
  const on=winterActive(s)&&!s.home?.interior&&!s.nursery?.interior&&!s.cave?.interior&&!s.testWorld?.enabled&&s.area==='sunny';
  if(this.root.visible!==on)this.root.visible=on;if(!on)return;
  if(now-(this.last??0)<90)return;this.last=now;
  for(let i=0;i<this.meta.length;i++){const m=this.meta[i],tw=.55+.45*Math.sin(now/420+m.phase);this.dummy.position.set(m.x,m.y,m.z);this.dummy.scale.setScalar(.6+tw*.7);this.dummy.updateMatrix();this.bulbs.setMatrixAt(i,this.dummy.matrix);}
  this.bulbs.instanceMatrix.needsUpdate=true;if(this.bulbs.instanceColor)this.bulbs.instanceColor.needsUpdate=true;
 }
}
