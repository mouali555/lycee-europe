// Arrangement original pour piano électrique, basse et percussions, 84 bpm.
export function studio(data,save,modal,icon){
 let ctx,fx,music,noise,next,beat=0;
 const settings=data.mix??={music:26,fx:65};
 function mix(){
  document.querySelector('#sound').innerHTML=icon(settings.music||settings.fx?'volume-2':'volume-x');
  if(!ctx)return;
  for(const [bus,v] of [[music,settings.music],[fx,settings.fx]])bus.gain.setTargetAtTime(v/100,ctx.currentTime,.018)
 }
 function init(){
  if(!window.AudioContext)return;
  if(!ctx){
   ctx=new AudioContext();fx=ctx.createGain();music=ctx.createGain();
   let out=ctx.createDynamicsCompressor();out.connect(ctx.destination);music.connect(out);fx.connect(out);
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1;
   music.gain.value=settings.music/100;fx.gain.value=settings.fx/100;next=ctx.currentTime+.04;setInterval(sequence,80);sequence()
  }
  if(ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{})
 }
 function note(bus,f,t,d,v,type='sine',end=f,attack=.005){
  const g=ctx.createGain(),o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+d);
  o.connect(g).connect(bus);o.start(t);o.stop(t+d+.02)
 }
 function brush(bus,t,d,f,v,end=f){
  const o=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(end,t+d);filter.Q.value=1.5;
  o.buffer=noise;o.loop=true;o.connect(filter).connect(g).connect(bus);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)
 }
 const chords=[[38,53,57,60,64],[43,53,59,62,69],[36,52,55,59,62],[41,52,57,60,67],[35,53,57,62,65],[40,50,56,60,65],[33,52,55,60,71],[33,49,55,59,64]];
 const hz=n=>440*2**((n-69)/12);
 function sequence(){
  if(ctx.state!=='running')return;
  next=Math.max(next,ctx.currentTime);
  while(next<ctx.currentTime+.25){
   let i=beat%8,b=Math.floor(beat/8),ch=chords[b%8],t=next+(i%2?.027:0);
   if(settings.music){
    if(i===0||i===5)ch.slice(1).forEach((n,j)=>{note(music,hz(n),t+.019*j,2.7,i?.038:.073,'sine',hz(n),.026);note(music,hz(n+12),t+.019*j,.48,.012)});
    if([0,3,6].includes(i))note(music,hz(ch[0]+(i===3?7:0)),t,1.1,i===0?.19:.115,'triangle');
    if(i===0||i===4)note(music,110,t,.32,.16,'sine',38);
    if(i%2)brush(music,t,.13,6800,.049);
    if(i===2||i===6)brush(music,t,.21,1800,.058,700);
    let n=[0,0,3,0,4,0,0,2,0,4,0,1,0,0,3,0][(beat+Math.floor(b/8)*3)%16];
    if(n){let pitch=hz(ch[n]+12);note(music,pitch,t,1.35,.052);note(music,pitch,t+.54,1.1,.014)}
   }
   next+=30/84;beat++
  }
 }
 for(const evt of ['pointerdown','keydown','click'])document.addEventListener(evt,init,{capture:true});
 document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume().catch(()=>{})});
 mix();
 const btn=document.querySelector('#sound');btn.setAttribute('aria-label','Réglages audio');btn.title='Musique et effets';
 btn.onclick=()=>{
  modal('Ambiance sonore','<p>Minuit · Piano électrique et basse</p>'+['music','fx'].map((k,i)=>'<label class="volume">'+(i?'Effets de jeu':'Musique')+'<input type="range" min="0" max="100" value="'+settings[k]+'" id="'+k+'"><output>'+settings[k]+' %</output></label>').join('')+'<button class="primary" id="mute">'+(settings.fx||settings.music?'Tout couper':'Réactiver le son')+'</button>');
  for(const k of ['music','fx']){const el=document.getElementById(k);el.oninput=()=>{settings[k]=+el.value;el.nextElementSibling.textContent=el.value+' %';mix();save();document.querySelector('#mute').textContent=settings.fx||settings.music?'Tout couper':'Réactiver le son'};el.onchange=()=>sfx('chip')}
  document.getElementById('mute').onclick=()=>{let on=settings.fx||settings.music;settings.fx=on?0:65;settings.music=on?0:26;mix();save();document.getElementById('modal').close()}
 };
 function sfx(kind,n=1){
  if(!ctx||!settings.fx)return;const t=ctx.currentTime;
  const ping=(f,delay=0,d=.13,v=.09)=>note(fx,f,t+delay,d,v);
  if(kind==='wheel'){
   let d=matchMedia('(prefers-reduced-motion: reduce)').matches?.31:4.85;
   brush(fx,t,d*1.1,1200,.32,210);brush(fx,t+d*.42,d*.53,720,.16,280);
   for(let a=0;a<d-.08;a+=.033+.21*(a/d)**3){const p=a/d;brush(fx,t+a,.042,2600-p*1450,.20);ping(1450-630*p,a,.035,.038)}
   for(let p of [.71,.81,.88,.935,.97])ping(550+220*p,d*p,.1,.095);return
  }
  if(kind==='card'){for(let i=0;i<n;i++){brush(fx,t+i*.099,.18,4600,.2,650);ping(180,i*.099+.06,.07,.07)}return}
  if(kind==='chip'){ping(1680);ping(2360,.019,.08,.04);brush(fx,t,.055,3220,.23);return}
  if(kind==='reel'){brush(fx,t,.12,760,.48);ping(260+90*n);ping(520+180*n,.023,.18,.07);return}
  if(kind==='roll'){brush(fx,t,1.55,890,.18,2400);for(let i=0;i<20;i++)ping(195+i*5,i*.075,.04,.05);return}
  const phrase=({win:[523,659,784,1047],up:[392,494,587,784,988,1175],hit:[660,988],miss:[220,165],draw:[330],lose:[247,196]})[kind]||[440];
  phrase.forEach((f,i)=>ping(f,.085*i,.45,.085))
 }
 return sfx
}