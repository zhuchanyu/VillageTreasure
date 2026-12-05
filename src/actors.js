import * as T from 'three';

function paint(color) { return new T.MeshStandardMaterial({color,flatShading:true,roughness:.86}); }
const fur=paint(0xd87840), cream=paint(0xffe7bd), dark=paint(0x403a33), sage=paint(0x378270), hat=paint(0x48674f), amber=paint(0xddac50), leather=paint(0x865138);
function part(parent,geometry,mat,position,scale=[1,1,1]) {
  const m=new T.Mesh(geometry,mat);m.position.set(...position);m.scale.set(...scale);parent.add(m);return m;
}
const ball=new T.IcosahedronGeometry(1,0),soft=new T.SphereGeometry(1,9,6),cone=new T.ConeGeometry(1,1,4),disc=new T.CylinderGeometry(1,1,1,12);
function blob(parent,m,p,s) {return part(parent,soft,m,p,s);}
export function fox(){
  const root=new T.Group(), body=new T.Group();root.add(body);
  blob(body,fur,[0,.56,0],[.255,.29,.21]);
  part(body,new T.CylinderGeometry(.195,.32,.36,9),sage,[0,.56,0]);
  blob(body,amber,[0,.68,.2],[.042,.046,.025]);
  blob(body,fur,[0,.98,.025],[.36,.30,.285]);
  for(const side of [-1,1]){
    const ear=part(body,cone,fur,[side*.224,1.265,.018],[.159,.34,.144]);ear.rotation.z=-side*.16;
    const inner=part(body,cone,leather,[side*.23,1.265,.105],[.093,.21,.062]);inner.rotation.z=-side*.16;
    blob(body,cream,[side*.142,.917,.202],[.179,.14,.123]);
    blob(body,dark,[side*.15,1.035,.265],[.034,.049,.027]);
    blob(body,cream,[side*.15-.006,1.051,.286],[.01,.012,.008]);
  }
  blob(body,cream,[0,.904,.26],[.125,.093,.145]);blob(body,dark,[0,.938,.375],[.056,.043,.043]);
  const cap=new T.Group();cap.position.set(0,1.218,0);cap.rotation.z=-.16;body.add(cap);
  part(cap,disc,hat,[0,0,.035],[.238,.035,.203]);blob(cap,hat,[0,.045,-.008],[.161,.098,.146]);
  const pin=part(cap,ball,amber,[.138,.13,.01],[.035,.115,.025]);pin.rotation.z=-.48;
  const tail=new T.Group();body.add(tail);tail.position.set(.04,.43,-.12);tail.rotation.x=-.91;tail.rotation.z=-.24;
  blob(tail,fur,[0,.24,0],[.14,.31,.14]);blob(tail,cream,[0,.49,0],[.11,.14,.11]);
  const strap=part(body,new T.BoxGeometry(.058,.36,.034),leather,[-.025,.58,.22]);strap.rotation.z=-.59;
  blob(body,leather,[.215,.42,.125],[.112,.115,.089]);
  const legs=[],arms=[];
  for(const side of [-1,1]){
    const l=new T.Group();body.add(l);l.position.set(side*.12,.39,0);legs.push(l);
    blob(l,fur,[0,-.112,0],[.080,.15,.078]);blob(l,dark,[0,-.282,.031],[.087,.094,.103]);
    const a=new T.Group();body.add(a);a.position.set(side*.21,.65,0);arms.push(a);
    blob(a,fur,[side*.034,-.123,.012],[.067,.135,.066]);blob(a,dark,[side*.04,-.202,.019],[.057,.06,.052]);
  }
  return {root,pose(phase,motion,t){
    legs.forEach((l,i)=>l.rotation.x=Math.sin(phase+i*Math.PI)*.59*motion);
    arms.forEach((a,i)=>a.rotation.x=-Math.sin(phase+i*Math.PI)*.44*motion);
    body.position.y=Math.abs(Math.cos(phase))*.047*motion+.012*Math.sin(t*2.8);
    tail.rotation.z=-.24+.16*Math.sin(t*3.8);
  }};
}
const coinGold=new T.MeshStandardMaterial({color:0xffcb52,metalness:.23,roughness:.32,emissive:0x986614,emissiveIntensity:.17});
const coinRim=paint(0xffe79a),stamp=paint(0xe7992e);
const tokenBody=new T.CylinderGeometry(.235,.235,.070,16),rim=new T.TorusGeometry(.196,.014,5,20);
export function token() {
  const g=new T.Group();
  part(g,tokenBody,coinGold,[0,0,0]).rotation.x=Math.PI/2;
  for(const s of [-1,1]){
    part(g,rim,coinRim,[0,0,s*.039]);
    part(g,new T.OctahedronGeometry(.13),stamp,[0,0,s*.043],[.78,1.15,.17]);
  }
  return g;
}
export function shadowTexture(){
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,4,64,64,64);
  grad.addColorStop(0,'rgba(70,58,34,.64)');grad.addColorStop(.6,'rgba(70,58,34,.32)');grad.addColorStop(1,'rgba(70,58,34,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c);
}

