// Original 16-bar village waltz. Run with Node to regenerate the bundled mono WAV.
import {writeFileSync} from 'node:fs';
const rate=22050, beat=.60, bars=16, samples=new Float32Array(rate*beat*3*bars);
const chords=[[55,59,62],[50,57,62],[52,55,59],[48,55,60],[55,59,62],[50,54,57],[48,52,55],[50,57,62]];
const melody=[[71,74,76],[74,69,66],[67,71,74],[72,71,67],[71,74,79],[78,74,69],[72,67,64],[66,69,74],
  [74,71,67],[69,74,78],[76,74,71],[72,76,79],[79,74,71],[69,66,62],[64,67,72],[69,66,67]];
function voice(start,midi,length,volume,flute=false){
  const begin=Math.round(start*rate),count=Math.round(length*rate),freq=440*2**((midi-69)/12);
  for(let i=0;i<count;i++){
    const t=i/rate, phase=2*Math.PI*freq*t+(flute?.07*Math.sin(t*30):0);
    const attack=Math.min(1,t/(flute?.058:.014)),release=Math.min(1,(length-t)/.09);
    const env=attack*release*Math.exp(-t*(flute?1:4));
    const wave=Math.sin(phase)+.24*Math.sin(2*phase)+.10*Math.sin(3*phase);
    samples[(begin+i)%samples.length]+=volume*env*wave;
  }
}
for(let bar=0;bar<bars;bar++){
  const start=bar*beat*3, chord=chords[bar%8];
  voice(start,chord[0]-12,beat*2,.15);
  for(let i=0;i<6;i++)voice(start+i*beat/2,chord[[0,2,1,2,0,1][i]]+12,beat*.95,.085);
  for(let i=0;i<3;i++)voice(start+i*beat,melody[bar][i],beat*(i===2?.92:.83),.19,true);
}
const wav=Buffer.alloc(44+samples.length*2);
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);
wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);
wav.write('data',36);wav.writeUInt32LE(samples.length*2,40);
samples.forEach((v,i)=>wav.writeInt16LE(Math.round(Math.tanh(v)*32767),44+i*2));
writeFileSync(new URL('../../public/assets/village-waltz.wav',import.meta.url),wav);
