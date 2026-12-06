import * as T from 'three';

function paint(color) { return new T.MeshStandardMaterial({color,flatShading:true,roughness:.86}); }
function part(parent,geometry,mat,position,scale=[1,1,1]) {
  const m=new T.Mesh(geometry,mat);m.position.set(...position);m.scale.set(...scale);parent.add(m);return m;
}
export function fox(root){
  const body=root.getObjectByName('Body'), tail=root.getObjectByName('Tail');
  const legs=['LegL','LegR'].map(name=>root.getObjectByName(name));
  const arms=['ArmL','ArmR'].map(name=>root.getObjectByName(name));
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

