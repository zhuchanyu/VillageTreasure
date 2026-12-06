// One looping source and one output bus for the score and collectible chimes.
export class GameAudio {
  constructor(url){this.url=url;this.enabled=false;this.active=true;}
  async toggle(){
    if(!this.context){
      const Context=window.AudioContext||window.webkitAudioContext;
      this.context=new Context();
      this.output=this.context.createGain();this.output.gain.value=0;
      this.output.connect(this.context.destination);
    }
    if(!this.enabled){
      await this.context.resume();
      if(!this.music){
        const response=await fetch(this.url);
        if(!response.ok)throw Error('无法读取配乐');
        const buffer=await this.context.decodeAudioData(await response.arrayBuffer());
        this.music=this.context.createBufferSource();
        this.music.buffer=buffer;this.music.loop=true;
        this.music.connect(this.output);this.music.start();
      }
    }
    this.enabled=!this.enabled;
    this.sync();
  }
  sync(){
    if(!this.context)return;
    const audible=this.enabled&&this.active;
    this.output.gain.value=audible?.78:0;
    if(audible)this.context.resume().catch(()=>{});
    else this.context.suspend().catch(()=>{});
  }
  note(freq,duration,delay=0){
    if(!this.enabled||!this.active)return;
    const ctx=this.context,osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay;
    osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.14,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain).connect(this.output);osc.start(t);osc.stop(t+duration+.01);
  }
}
