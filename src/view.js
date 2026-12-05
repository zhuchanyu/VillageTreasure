const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const defaultPitch = Math.atan2(10.4, 12.9);

export class VillageView {
  constructor(canvas, canPlay) {
    this.pointers = new Map();
    this.reset();
    const canOrbit = () => canPlay() && !this.overview;
    canvas.addEventListener('pointerdown', e => {
      if (!canOrbit() || e.button !== 0 || this.pointers.size >= 2) return;
      this.pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
      canvas.setPointerCapture(e.pointerId);
    });
    const separation = () => {
      const [a,b] = this.pointers.values();
      return Math.hypot(a.x-b.x, a.y-b.y);
    };
    canvas.addEventListener('pointermove', e => {
      const p = this.pointers.get(e.pointerId);
      if (!p || !canOrbit()) return;
      const pinch = this.pointers.size === 2;
      const before = pinch ? separation() : 0;
      if (!pinch) {
        this.yaw -= (e.clientX-p.x)*.009;
        this.pitch = clamp(this.pitch+(e.clientY-p.y)*.006, .43, 1.32);
      }
      p.x=e.clientX; p.y=e.clientY;
      if (pinch) this.scaleBy(Math.max(1,before)/Math.max(1,separation()));
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      canvas.addEventListener(type,e => this.pointers.delete(e.pointerId));
    }
    canvas.addEventListener('wheel', e => {
      if (!canOrbit()) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1;
      this.scaleBy(Math.exp(clamp(e.deltaY*unit*.0015,-1,1)));
    }, {passive:false});
  }
  scaleBy(factor) { this.scale = clamp(this.scale*factor,.65,2.35); }
  reset() {
    this.pointers.clear();
    this.yaw=0; this.pitch=defaultPitch; this.scale=1; this.overview=false;
  }
  get heading() { return this.overview ? 0 : this.yaw; }
}
