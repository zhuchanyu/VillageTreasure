import './style.css';
import {Run,COINS,timecode} from './game.js';
import {village} from './world.js';
import {VillageView} from './view.js';
const $=id=>document.getElementById(id);
const assets=new URL('assets/',document.baseURI);
const keys=new Set(),arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'];
let world,run,mapData,mode='intro',audio=null,muted=true,stickId=null,joyX=0,joyZ=0,lastFrame=0,sceneTime=0,toastUntil=0,previousTime='',lastMap=0;
function announce(text){$('toast').textContent=text;$('toast').classList.add('on');toastUntil=performance.now()+850;}
const view=new VillageView($('world'),()=>mode==='play');
function showOverview(enabled){
  view.overview=enabled;view.pointers.clear();
  $('mini').setAttribute('aria-pressed',String(enabled));
  $('view-label').textContent=enabled?'返回跟随':'全村总览';
}
$('mini').onclick=()=>{if(mode==='play')showOverview(!view.overview);};
function note(freq,duration,delay=0){
  if(muted||!audio)return;
  const osc=audio.createOscillator(),volume=audio.createGain(),t=audio.currentTime+delay;
  osc.type='sine';osc.frequency.value=freq;volume.gain.setValueAtTime(.0001,t);volume.gain.exponentialRampToValueAtTime(.12,t+.012);volume.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(volume).connect(audio.destination);osc.start(t);osc.stop(t+duration+.01);
}
$('sound').onclick=async()=>{
  if(!audio) {const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;audio=new Context();}
  await audio.resume();muted=!muted;$('sound').setAttribute('aria-pressed',String(!muted));
  const label=muted?'开启音效':'关闭音效';$('sound').title=label;$('sound').setAttribute('aria-label',label);note(660,.13);
};
function clearInput(){keys.clear();if(stickId!==null&&$('stick').hasPointerCapture(stickId))$('stick').releasePointerCapture(stickId);stickId=null;joyX=joyZ=0;$('stick').firstElementChild.style.transform='';}
function setMode(next){
  mode=next;document.body.dataset.mode=next;clearInput();view.pointers.clear();lastFrame=performance.now();
  const dialog=next==='paused'||next==='won';$('overlay').hidden=!dialog;
  if(dialog){
    const won=next==='won';
    $('dialog-title').textContent=won?'宝藏集齐了！':'歇一会儿';
    $('dialog-text').textContent=won?'小狐狸找齐了 10 枚金币，用时 '+timecode(run.time)+'。':'小狐狸正在等你，计时已暂停。';
    $('resume').textContent=won?'再玩一次':'继续寻宝';$('again').hidden=won;$('resume').focus();
  }else if(next==='play'){document.activeElement?.blur();}
}
function restart(){
  view.reset();showOverview(false);
  run.reset();world.reset();$('count').innerHTML='0 <em>/ 10</em>';$('time').textContent='00:00';previousTime='';$('toast').classList.remove('on');setMode('play');paintMap();
}
$('start').onclick=restart;$('pause').onclick=()=>{if(mode==='play')setMode('paused');};
$('resume').onclick=()=>mode==='won'?restart():setMode('play');$('again').onclick=restart;
window.addEventListener('keydown',e=>{
  if(mode==='play' && e.code==='KeyM' && !e.repeat){showOverview(!view.overview);return;}
  if(e.code==='Escape'&&!e.repeat){if(mode==='play')setMode('paused');else if(mode==='paused')setMode('play');return;}
  if(mode==='play'&&arrows.includes(e.code)){e.preventDefault();keys.add(e.code);}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function suspend(){if(mode==='play')setMode('paused');clearInput();}
window.addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
const stick=$('stick');
function stickMove(e){
  if(e.pointerId!==stickId)return;
  const box=stick.getBoundingClientRect(),x=e.clientX-box.left-box.width/2,z=e.clientY-box.top-box.height/2;
  const radius=box.width*.35,d=Math.hypot(x,z),scale=Math.max(radius,d);joyX=x/scale;joyZ=z/scale;
  stick.firstElementChild.style.transform='translate('+joyX*radius+'px,'+joyZ*radius+'px)';
}
stick.onpointerdown=e=>{if(stickId!==null||mode!=='play')return;e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(stickId);stickMove(e);};
stick.onpointermove=stickMove;stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===stickId){stickId=null;joyX=joyZ=0;stick.firstElementChild.style.transform='';}};
function paintMap(){
  const canvas=$('map'),ctx=canvas.getContext('2d'),s=9.2,px=x=>130+x*s,pz=z=>98+z*s;
  ctx.clearRect(0,0,260,200);
  function poly(points,fill){ctx.beginPath();points.forEach(([x,z],i)=>i?ctx.lineTo(px(x),pz(z)):ctx.moveTo(px(x),pz(z)));ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
  function dot(x,z,r,color){ctx.beginPath();ctx.arc(px(x),pz(z),r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
  poly(mapData.boundary,'#d8dfbe');
  for(const o of mapData.obstacles){if(o.polygon)poly(o.polygon,'#ac9573');else if(o.center)dot(...o.center,o.name==='Fountain'?9:2.8,o.name==='Fountain'?'#70aaa0':'#95aa78');}
  COINS.forEach(([x,z],i)=>{if(!run.found.has(i)){dot(x,z,4.7,'#ab742a');dot(x,z,2.9,'#f9d36a');}});
  dot(run.x,run.z,6.4,'#fff7e3');dot(run.x,run.z,4.5,'#a94936');
  canvas.setAttribute('aria-label','村庄地图，小狐狸位于 '+run.x.toFixed(2)+', '+run.z.toFixed(2));
}
function coin(i){world.pickup(i);$('count').innerHTML=run.found.size+' <em>/ 10</em>';note(740,.15);note(990,.23,.07);announce('✦  金币 +1');}
function held(a,b){return keys.has(a)||keys.has(b)?1:0;}
function tick(now){
  const dt=lastFrame?Math.max(0,(now-lastFrame)/1000):0;lastFrame=now;
  let vx=0,vz=0;
  if(mode==='play'){
    const x=run.x,z=run.z;
    const horizontal=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+joyX;
    const vertical=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+joyZ;
    const cos=Math.cos(view.heading),sin=Math.sin(view.heading);
    run.step(horizontal*cos+vertical*sin,vertical*cos-horizontal*sin,dt,coin);
    vx=(run.x-x)/(3.5*dt||1);vz=(run.z-z)/(3.5*dt||1);
    const display=timecode(run.time);if(display!==previousTime){$('time').textContent=display;previousTime=display;}
    if(now-lastMap>70||run.found.size===10){paintMap();lastMap=now;}
    if(run.found.size===10){setMode('won');$('toast').classList.remove('on');[659,831,988,1318].forEach((f,i)=>note(f,.32,i*.12));}
  }
  if(now>toastUntil)$('toast').classList.remove('on');
  const sceneDt=mode==='paused'||mode==='won'?0:Math.min(dt,.10);sceneTime+=sceneDt;
  world.draw(run,mode==='intro',sceneDt,sceneTime,vx,vz);requestAnimationFrame(tick);
}
async function boot(){
  try{
    [world,mapData]=await Promise.all([village($('world'),new URL('village.glb',assets).href,view),fetch(new URL('map.json',assets)).then(r=>{if(!r.ok)throw Error('地图读取失败');return r.json();})]);
    run=new Run(mapData);world.reset();world.draw(run,true,0,0,0,0);$('start').disabled=false;$('start').textContent='开始寻宝';requestAnimationFrame(tick);
  }catch(error){console.error(error);$('start').textContent='重新加载';$('start').disabled=false;$('start').onclick=()=>location.reload();$('load-status').textContent='村庄加载失败，请确认浏览器支持 WebGL 2 后重试。';}
}
boot();

