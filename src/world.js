import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {fox,token,shadowTexture} from './actors.js';
import {COIN_COUNT,ground} from './game.js';
export async function village(host,url,view) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
  renderer.domElement.setAttribute('aria-label','小狐狸与泉畔村');host.append(renderer.domElement);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,9,-9,.1,120);
  const loader=new GLTFLoader();
  const [gltf,foxAsset]=await Promise.all([loader.loadAsync(url),loader.loadAsync(new URL('fox.glb',url).href)]);
  scene.add(gltf.scene);
  const mix=new T.AnimationMixer(gltf.scene);
  gltf.animations.forEach(clip=>mix.clipAction(clip).play());
  const masks=[];
  gltf.scene.children.forEach(o=>{
    const solid=/Cottage|Woodland.tree/.test(o.name);
    o.traverse(child=>{if(child.isMesh){child.receiveShadow=true;child.castShadow=solid || /fence|fountain/i.test(o.name);}});
    if(solid)masks.push({o,box:new T.Box3().setFromObject(o),faded:false,materials:null});
  });
  scene.add(new T.HemisphereLight(0xfff3d1,0xb6c8ac,2.22));
  const sun=new T.DirectionalLight(0xffe2b5,3.15);sun.position.set(-12,21,12);sun.castShadow=true;scene.add(sun);
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:65});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.023;sun.shadow.bias=-.00035;
  const shadeMap=shadowTexture();
  function shade(w,d,opacity) {
    const m=new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity,depthWrite:false,toneMapped:false});
    const p=new T.Mesh(new T.PlaneGeometry(w,d),m);p.rotation.x=-Math.PI/2;scene.add(p);return p;
  }
  const islandShade=shade(32,24,.6);islandShade.position.set(.45,-.97,.35);
  const catchShadow=new T.Mesh(new T.PlaneGeometry(120,120),new T.ShadowMaterial({opacity:.14}));catchShadow.rotation.x=-Math.PI/2;catchShadow.position.y=-.965;catchShadow.receiveShadow=true;scene.add(catchShadow);
  const hero=fox(foxAsset.scene);scene.add(hero.root);const heroShade=shade(.86,.64,.75);
  const coins=Array.from({length:COIN_COUNT},()=>{
    const mesh=token();scene.add(mesh);
    return {mesh,contact:shade(.55,.41,.55)};
  });
  const sparks=[];
  const sparkGeo=new T.OctahedronGeometry(.067),sparkMat=new T.MeshBasicMaterial({color:0xffce57});
  function pickup(i){
    const c=coins[i];c.mesh.visible=c.contact.visible=false;
    for(let j=0;j<9;j++){
      const mesh=new T.Mesh(sparkGeo,sparkMat);mesh.position.copy(c.mesh.position);scene.add(mesh);
      const a=j*Math.PI*2/9;sparks.push({mesh,dx:Math.cos(a),dz:Math.sin(a),life:0});
    }
  }
  const look=new T.Vector3(),goal=new T.Vector3(),offset=new T.Vector3(),ray=new T.Ray(),end=new T.Vector3(),hit=new T.Vector3();
  const pinLayer=document.createElement('div');
  pinLayer.className='pins';pinLayer.hidden=true;host.append(pinLayer);
  function pin(label,classname){
    const el=document.createElement('span');el.textContent=label;el.className=classname;pinLayer.append(el);return el;
  }
  const coinPins=coins.map(()=>pin('✦','gold-pin'));
  const playerPin=pin('你','player-pin'),projected=new T.Vector3();
  function place(el,pos){
    projected.copy(pos).project(camera);
    el.style.left=((projected.x+1)*50)+'%';el.style.top=((1-projected.y)*50)+'%';
  }
  let w=1,h=1,half=9,wasIntro=null,wasOverview=false,phase=0,facing=0;
  function frame(intro,dt,reset){
    w=Math.max(1,host.clientWidth);h=Math.max(1,host.clientHeight);
    if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false);
    const aspect=w/h;
    const overview=!intro && view.overview;
    let desired=Math.max(4.95,4.1/aspect)*view.scale;
    if(intro)desired=Math.max(8.25,14.25/aspect);
    if(overview)desired=Math.max(13,14.5/aspect);
    const snap=reset||intro!==wasIntro||overview!==wasOverview;
    half=snap?desired:T.MathUtils.lerp(half,desired,1-Math.exp(-dt*6));
    Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});camera.updateProjectionMatrix();
    if(intro){goal.set(0,.8,0);offset.set(7.4,21.8,33);}
    else if(overview){goal.set(0,.45,0);offset.set(0,30,4);}
    else{
      goal.copy(hero.root.position);goal.y+=.52;
      const reach=16.6*Math.cos(view.pitch);
      offset.set(reach*Math.sin(view.yaw),16.6*Math.sin(view.pitch),reach*Math.cos(view.yaw));
    }
    if(snap)look.copy(goal);else look.lerp(goal,1-Math.exp(-dt*7.5));
    camera.position.copy(look).add(offset);camera.lookAt(look);camera.updateMatrixWorld();wasIntro=intro;wasOverview=overview;
    pinLayer.hidden=!overview;
    if(overview){
      coins.forEach(({mesh},i)=>{coinPins[i].hidden=!mesh.visible;if(mesh.visible)place(coinPins[i],mesh.position);});
      place(playerPin,hero.root.position);
    }
    end.copy(hero.root.position);end.y+=.85;ray.origin.copy(camera.position);ray.direction.subVectors(end,ray.origin).normalize();
    for(const mask of masks){
      const intercept=!intro && !overview && ray.intersectBox(mask.box,hit) && hit.distanceTo(camera.position)<end.distanceTo(camera.position)-.15;
      const faded=Boolean(intercept);if(faded===mask.faded)continue;mask.faded=faded;
      if(!mask.materials){mask.materials=[];mask.o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();mask.materials.push(m.material);}});}
      mask.materials.forEach(m=>{m.transparent=faded;m.opacity=faded?.26:1;m.depthWrite=!faded;m.needsUpdate=true;});
    }
  }
  function reset(positions){
    positions.forEach(([x,z],i)=>{
      const {mesh,contact}=coins[i];
      mesh.position.set(x,ground(x,z)+.61,z);
      contact.position.set(x,ground(x,z)+.009,z);
      mesh.visible=contact.visible=true;
    });
    for(const p of sparks)scene.remove(p.mesh);sparks.length=0;wasIntro=null;facing=Math.PI;
  }
  function draw(run,intro,dt,t,vx,vz){
    mix.update(dt);const moving=Math.min(1,Math.hypot(vx,vz));phase+=dt*10.8*moving;
    if(moving>.01){const target=Math.atan2(vx,vz);facing+=Math.atan2(Math.sin(target-facing),Math.cos(target-facing))*(1-Math.exp(-dt*15));}
    hero.root.position.set(run.x,ground(run.x,run.z),run.z);hero.root.rotation.y=facing;hero.pose(phase,moving,t);
    heroShade.position.set(run.x,hero.root.position.y+.012,run.z);
    coins.forEach(({mesh},i)=>{mesh.rotation.y=t*2.4+i*.71;mesh.position.y=ground(...run.coins[i])+.61+.095*Math.sin(t*3+i);});
    for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.life+=dt;p.mesh.position.x+=p.dx*dt;p.mesh.position.z+=p.dz*dt;p.mesh.position.y+=dt*(2.4-5*p.life);p.mesh.scale.setScalar(Math.max(0,1-p.life/.60));if(p.life>=.60){scene.remove(p.mesh);sparks.splice(i,1);}}
    frame(intro,dt,false);renderer.render(scene,camera);
  }
  renderer.shadowMap.needsUpdate=true;
  return {draw,reset,pickup};
}

