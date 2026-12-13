import * as T from 'three';
const tau=2*Math.PI, step=tau/37, seq=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const make=(w,h=w)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
function dial(){
 const c=make(2048),g=c.getContext('2d'); g.translate(1024,1024);g.scale(512,512);
 const circle=(r,color)=>{g.fillStyle=color;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
 circle(2,'#d7b672');
 for(let i=0;i<37;i++){
  const color=i===0?'#00b884':i%2?'#ee304c':'#171524';
  g.save();g.rotate(i*step);
  for(const [a,b,k] of [[1.53,1.98,color],[1.145,1.51,color]]){
   g.beginPath();g.arc(0,0,b,-Math.PI/2-step*.493,-Math.PI/2+step*.493);
   g.arc(0,0,a,-Math.PI/2+step*.493,-Math.PI/2-step*.493,true);g.closePath();g.fillStyle=k;g.fill();
  }
  g.scale(1/512,1/512);g.fillStyle='white';g.font='bold 92px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(seq[i],0,-898);g.restore();
 }
 let shade=g.createRadialGradient(0,0,1.1,0,0,2);
 for(let [p,v] of [[0,.76],[.33,.23],[.46,.65],[.49,0],[.94,.04],[1,.45]])shade.addColorStop(p,'rgba(5,2,20,'+v+')');
 circle(2,shade);circle(1.13,'#231638');return c
}
function environment(){
 const c=make(1024,512),g=c.getContext('2d');
 let grad=g.createLinearGradient(0,0,0,512);
 ['#fff8df','#666666','#333333','#151515','#bbbbbb','#202020','#101010'].forEach((v,i)=>grad.addColorStop(i/6,v));
 g.fillStyle=grad;g.fillRect(0,0,1024,512);
 for(let i of [25,156,380,550,720,950]){g.fillStyle=i%3?'#fff5dc':'#eeeeee';g.fillRect(i,50,73,203);g.fillRect(i+79,90,6,170)}
 const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;return t
}
function render3d(host,texture,canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.1,80);
 camera.position.set(0,9.7,6.7);camera.lookAt(0,.105,0);
 scene.environment=environment();scene.environmentIntensity=1.3;
 const rotor=new T.Group();scene.add(rotor);
 const metal=(color,m=.7,r=.22)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,side:T.DoubleSide});
 const gold=metal(0xffcc79,.84,.18),edge=metal(0xffe6a9,.76,.14), shell=metal(0x242424),black=metal(0x101010,.45),purple=metal(0x222222,.55),ivory=metal(0xffffff,.1,.15);
 function add(geo,mat,parent=scene){let o=new T.Mesh(geo,mat);parent.add(o);return o}
 function lathe(profile,mat,parent){return add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),160),mat,parent)}
 function ring(r,h,t,m,parent){const o=add(new T.TorusGeometry(r,t,10,160),m,parent);o.rotation.x=Math.PI/2;o.position.y=h;return o}
 lathe([[0,-.31],[2.28,-.31],[2.48,-.17],[2.56,.12],[2.56,.45],[2.51,.56],[2.44,.59],[2.31,.59],[2.23,.54],[2.22,.39],[2,.118],[1.95,0]],shell);
 lathe([[2.24,.51],[2.21,.34],[2.01,.102],[1.97,.1]],black);
 ring(2.48,.57,.033,edge);ring(2.27,.576,.043,gold);ring(2.54,.46,.022,gold);ring(2.54,.05,.024,gold);
 ring(2.55,.18,.029,new T.MeshBasicMaterial({color:0xcba668}));ring(2.37,.593,.009,edge);
 ring(2.01,.117,.033,gold);ring(1.525,.119,.022,gold,rotor);ring(1.135,.145,.05,edge,rotor);
 const tex=new T.CanvasTexture(texture);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const face=add(new T.CircleGeometry(2,180),new T.MeshBasicMaterial({map:tex}),rotor);face.rotation.x=-Math.PI/2;face.position.y=.1;
 let bars=new T.InstancedMesh(new T.BoxGeometry(.016,.09,.38),edge,37);
 for(let i=0;i<37;i++){let a=step*(i+.5);bars.setMatrixAt(i,new T.Matrix4().makeRotationY(-a).setPosition(1.33*Math.sin(a),.145,-1.33*Math.cos(a)))}
 rotor.add(bars);
 for(let i=0;i<8;i++){const a=i*tau/8;const o=add(new T.OctahedronGeometry(.075),edge);o.position.set(2.127*Math.sin(a),.31,-2.127*Math.cos(a));o.rotation.y=-a;o.scale.x=1.65}
 lathe([[1.12,.13],[1.04,.23],[.94,.26],[.55,.41],[.36,.51],[0,.51]],purple,rotor);
 ring(.95,.26,.014,gold,rotor);ring(.89,.286,.008,edge,rotor);ring(.55,.41,.023,gold,rotor);
 lathe([[.46,.41],[.43,.5],[.32,.56],[.28,.6],[.26,.66],[.17,.71],[.115,.86],[.1,1.13],[0,1.14]],gold,rotor);
 ring(.29,.59,.041,edge,rotor);
 function sphere(r,m,p){return add(new T.SphereGeometry(r,28,18),m,p)}
 sphere(.16,edge,rotor).position.y=1.14;
 for(let i=0;i<2;i++){let a=i*Math.PI/2;let b=add(new T.CylinderGeometry(.036,.036,1.29,16),gold,rotor);b.rotation.z=Math.PI/2;b.rotation.order='YZX';b.rotation.y=a;b.position.y=.91;
 for(let j of [-.64,.64])sphere(.081,edge,rotor).position.set(j*Math.cos(a),.91,-j*Math.sin(a))}
 const ball=sphere(.101,ivory);const light=new T.DirectionalLight(0xfff6eb,2.25);light.position.set(-4,7,4);scene.add(light,new T.HemisphereLight(0xffffff,0xaaaaaa,1.1));
 const bounce=new T.DirectionalLight(0xeeeeee,2);bounce.position.set(3,3,-5);scene.add(bounce);
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=2*Math.atan(Math.max(2.4,2.78/camera.aspect)/11.78)*180/Math.PI;camera.updateProjectionMatrix()}
 resize();new ResizeObserver(resize).observe(host);
 return (a,b,r,y)=>{rotor.rotation.y=-a;ball.position.set(r*Math.sin(b),y,-r*Math.cos(b));renderer.render(scene,camera)}
}
function fallback(host,t,c){
 const g=c.getContext('2d');c.width=1200;c.height=1000;
 const disk=(r,k)=>{g.fillStyle=k;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
 const grad=(...colors)=>{let v=g.createLinearGradient(-540,-100,540,100);colors.forEach((s,i)=>v.addColorStop(i/(colors.length-1),s));return v};
 return (a,b,r)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1200,1000);g.translate(600,474);g.scale(1,.82);
 const brass=grad('#945322','#ffeda9','#9b5729','#fff6ce','#dda050','#fff3c9','#854121'),ink=grad('#1a1025','#444444','#222222','#555555','#100c21');
 g.translate(0,56);disk(566,ink);g.translate(0,-29);disk(566,'#cba668');g.translate(0,-27);
 for(let [n,k] of [[566,brass],[555,ink],[513,brass],[501,'#171323'],[455,brass]])disk(n,k);
 g.save();g.rotate(a);g.drawImage(t,-450,-450,900,900);disk(256,brass);disk(243,ink);disk(198,brass);disk(194,ink);disk(102,brass);disk(87,ink);disk(66,brass);g.translate(0,0);g.shadowColor='#080514';g.shadowBlur=15;g.shadowOffsetY=20;
 for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.fillStyle='#ffce83';g.fillRect(0,-8,143,16);g.translate(142,0);disk(18,'#ffdea6');g.translate(-142,0)}disk(35,brass);g.restore();
 g.translate(Math.sin(b)*225*r,-Math.cos(b)*225*r);g.shadowColor='#030208';g.shadowBlur=10;g.shadowOffsetY=8;disk(22,'#fffdfa')}
}
export function init(host){
 let tex=dial(),canvas=make(100),draw;
 try{draw=render3d(host,tex,canvas);host.dataset.mode='3d'}catch(e){canvas=make(100);draw=fallback(host,tex,canvas);host.dataset.mode='2d'}
 host.append(canvas);
 let angle=.22,ball=-1.05,rad=2.14,h=.39,spin=null,prev=0,stopped=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function frame(now){
  requestAnimationFrame(frame);if(!host.clientWidth||document.hidden)return;
  if(!spin&&(stopped||now-prev<42))return;
  if(spin){
   let s=spin,t=Math.min(1,(now-s.start)/s.duration),q=1-(1-t)**2.4,drop=Math.max(0,Math.min(1,(t-.49)/.4)),d=drop*drop*(3-2*drop);
   angle=s.a+s.da*q;ball=s.b+s.db*(1-(1-t)**2.05);
   rad=2.14-.81*d+.054*Math.sin(drop*7*Math.PI)*Math.sin(drop*Math.PI);
   h=.41-.207*d+.12*Math.abs(Math.sin(drop*5*Math.PI))*Math.sin(drop*Math.PI);
   if(t===1){angle%=tau;ball%=tau;spin=null;stopped=true;s.resolve()}
  }else if(!reduced){angle+=.00016*Math.min(60,now-prev)}
  draw(angle,ball,rad,h);prev=now;if(reduced&&!spin)stopped=true
 }
 requestAnimationFrame(frame);
 new ResizeObserver(()=>{if(host.clientWidth)draw(angle,ball,rad,h)}).observe(host);
 return (n)=>new Promise(resolve=>{let da=2*tau+((Math.PI-angle-seq.indexOf(n)*step)%tau+tau)%tau;
 const final=angle+da+seq.indexOf(n)*step;
 spin={a:angle,b:ball,da,db:-5*tau-((ball-final)%tau+tau)%tau,start:performance.now(),duration:reduced?320:4850,resolve}})
}