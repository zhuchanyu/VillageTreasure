// Horizontal coordinates are glTF X/Z. A Blender (x,y,z) becomes (x,z,-y).
export const START = [-2.95, 7.72];
export const COINS = [
  [-3.43, 6.18], [-5.10, 2.40], [-3.0, -1.38], [-6.25, -3.60],
  [-1.18, -6.87], [2.65, -3.35], [6.04, -0.35], [4.13, 3.75],
  [0.75, 5.62], [1.82, 0.61],
];
export const RADIUS = .27;
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
export function segmentDistance(x,z,[a,b]) {
  const dx=b[0]-a[0], dz=b[1]-a[1];
  const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
}
function polygon(x,z,points,radius,interior) {
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++) {
    const a=points[i], b=points[j];
    if(segmentDistance(x,z,[a,b])<radius) return false;
    if((a[1]>z)!==(b[1]>z) && x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
  }
  return inside===interior;
}
export function walkable(map,x,z,radius=RADIUS) {
  if(!polygon(x,z,map.boundary,radius,true)) return false;
  for(const ob of map.obstacles) {
    if(ob.center && Math.hypot(x-ob.center[0],z-ob.center[1])<ob.r+radius) return false;
    if(ob.segment && segmentDistance(x,z,ob.segment)<ob.r+radius) return false;
    if(ob.polygon && !polygon(x,z,ob.polygon,radius,false)) return false;
  }
  return true;
}
export class Run {
  constructor(map) { this.map=map; this.reset(); }
  reset() {
    [this.x,this.z]=START; this.found=new Set(); this.time=0;
  }
  step(dx,dz,dt,onCoin) {
    this.time+=dt;
    const length=Math.hypot(dx,dz);
    const distance=3.5*Math.min(dt,.18);
    if(length && distance) {
      const n=Math.max(1,Math.ceil(distance/.10));
      const sx=dx/Math.max(1,length)*distance/n, sz=dz/Math.max(1,length)*distance/n;
      for(let i=0;i<n;i++) {
        if(walkable(this.map,this.x+sx,this.z+sz)) { this.x+=sx; this.z+=sz; }
        else {
          if(walkable(this.map,this.x+sx,this.z)) this.x+=sx;
          if(walkable(this.map,this.x,this.z+sz)) this.z+=sz;
        }
      }
    }
    COINS.forEach(([x,z],i)=>{
      if(!this.found.has(i) && Math.hypot(x-this.x,z-this.z)<.63) {
        this.found.add(i); onCoin(i);
      }
    });
  }
}
export function ground(x,z) { return Math.hypot(x,z)<3.04?.125:.026; }
export function timecode(t) {
  const n=Math.floor(t);return [Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
}

