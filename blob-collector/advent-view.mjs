// Jakob 28.11.: Adventskalender als Bild an der Wand im Haus (dasselbe Bild wie in groß, klein) und der Weihnachtskranz an der Haustür.
import * as T from './vendor/three.module.js';
import {ADVENT_IMAGE,ADVENT_WALL,ADVENT_DOOR} from './advent-config.mjs';
import {adventActive,adventToday,canOpenDoor,wreathHung,ADVENT_DAYS} from './advent.mjs';
import {HOME_ROOM,inHome} from './home-space.mjs';
import {sunnyHeight} from './sunny-area.mjs';
export class AdventView{
 constructor(scene){
  this.root=new T.Group();scene.add(this.root);
  const wood=new T.MeshStandardMaterial({color:'#7a4a2a',roughness:.7}),gold=new T.MeshStandardMaterial({color:'#d4a63a',roughness:.4,metalness:.3,emissive:'#ffcf5a',emissiveIntensity:0});
  const tex=new T.TextureLoader().load(ADVENT_IMAGE.src);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  this.wall=new T.Group();
  const frame=new T.Mesh(new T.BoxGeometry(1.38,2.04,.09),wood);frame.position.z=-.01;this.wall.add(frame);
  const rim=new T.Mesh(new T.BoxGeometry(1.3,1.96,.06),gold);rim.position.z=.0;this.wall.add(rim);this.rim=rim;
  const pic=new T.Mesh(new T.PlaneGeometry(1.2,1.8),new T.MeshBasicMaterial({map:tex}));pic.position.z=.045;this.wall.add(pic);
  this.glow=new T.Mesh(new T.PlaneGeometry(1.8,2.5),new T.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));this.glow.position.z=-.05;this.wall.add(this.glow);
  this.wall.position.set(ADVENT_WALL.x,HOME_ROOM.floor+1.55,ADVENT_WALL.z+.04);this.wall.visible=false;this.root.add(this.wall);
  // Kranz an der Haustür: Zweigring, Beeren, rote Schleife
  this.wreath=new T.Group();const green=new T.MeshStandardMaterial({color:'#2f7a46',roughness:.8}),red=new T.MeshStandardMaterial({color:'#c0392b',roughness:.5});
  const ring=new T.Mesh(new T.TorusGeometry(.34,.1,8,24),green);this.wreath.add(ring);
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,leaf=new T.Mesh(new T.SphereGeometry(.07,6,5),new T.MeshStandardMaterial({color:i%2?'#3f8a4a':'#2a6a3c',roughness:.8}));leaf.position.set(Math.cos(a)*.34,Math.sin(a)*.34,.05);leaf.scale.set(1.3,.8,.9);leaf.rotation.z=a;this.wreath.add(leaf);}
  for(let i=0;i<6;i++){const a=i*1.05+.4,b=new T.Mesh(new T.SphereGeometry(.035,6,5),red);b.position.set(Math.cos(a)*.34,Math.sin(a)*.34,.12);this.wreath.add(b);}
  for(const k of [-1,1]){const lobe=new T.Mesh(new T.SphereGeometry(.11,8,6),red);lobe.scale.set(1.2,.7,.5);lobe.position.set(k*.1,-.3,.14);lobe.rotation.z=k*.5;this.wreath.add(lobe);const tail=new T.Mesh(new T.BoxGeometry(.07,.2,.02),red);tail.position.set(k*.06,-.46,.12);tail.rotation.z=k*.25;this.wreath.add(tail);}
  const knot=new T.Mesh(new T.SphereGeometry(.05,6,5),new T.MeshStandardMaterial({color:'#a82b2b'}));knot.position.set(0,-.3,.16);this.wreath.add(knot);
  this.wreath.position.set(ADVENT_DOOR.x,sunnyHeight(ADVENT_DOOR.x,ADVENT_DOOR.z)+1.55,ADVENT_DOOR.z+.06);this.wreath.visible=false;this.root.add(this.wreath);
 }
 update(s,now=performance.now()){
  const home=inHome(s),active=adventActive(s);
  this.wall.visible=home&&active;
  if(this.wall.visible){const t=adventToday(s);let free=false;for(let n=1;n<=t&&!free;n++)free=canOpenDoor(s,n);const pulse=free?.5+.5*Math.sin(now/380):0;this.rim.material.emissiveIntensity=pulse*.9;this.glow.material.opacity=pulse*.28;}
  this.wreath.visible=!home&&!s.nursery?.interior&&wreathHung(s);
 }
}
