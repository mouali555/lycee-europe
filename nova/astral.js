export function adventure({root,data,save,update,sfx,notify,fmt}){
 const levels=[1,2,4,6,8,10],titles=['Vagabond','Éclaireur','Mercenaire','Paladin runique','Seigneur draconique','Parangon astral'];
 const trials=['La clairière','Le gué oublié','Les deux lunes','Le col de verre','La cité enfouie','Les pierres chantantes','Le pic des brumes','Le cœur du dragon','La porte solaire','Le dernier astre'];
 const hero=data.hero??={level:1,cleared:0,stars:0,best:0};
 let active=false,frame,aim=50,target=50,half=12,marks=[],last=0,start=0,level=hero.level;
 const $=s=>root.querySelector(s),cost=()=>20+10*level;
 function render(){
  level=hero.level;const rank=levels.findLastIndex(n=>level>=n),done=hero.cleared>=level;
  root.innerHTML=`<aside class="portrait"><img src="/nova/heros/${rank+1}.png" alt="${titles[rank]}"><div class="heroname"><small>NIVEAU ${level} / 10</small><h2>${titles[rank]}</h2><div class="steps">${Array.from({length:10},(_,i)=>'<i class="'+(level>i?'lit':'')+'"></i>').join('')}</div></div></aside>
  <div class="quest"><div class="questtop"><small>ÉPREUVE ${level} / 10</small><span>✦  ${hero.stars} cristaux</span></div>
  <h2>${trials[level-1]}</h2>
  <div class="seal"><div class="halo"></div><svg viewBox="0 0 120 160" aria-hidden="true"><path fill="#b9f1ff" d="M60 0 111 70 60 160 9 70Z"/><path fill="#4375b6" d="m60 0 15 70 36 0Z"/><path fill="#346da3" d="M9 70 60 160 45 70Z"/><path fill="#76dcff" d="M60 0 45 70 75 70Z"/><path fill="#1d416b" d="M75 70 111 70 60 160Z"/><path fill="#4a98d9" d="M45 70 75 70 60 160Z"/><path fill="#fff" d="m45 70 15 -70 -9 66 24 4Z"/></svg></div>
  <div class="marks"></div><div class="meter"><div class="zone"></div><i></i></div>
  <div class="hint" role="status">${done?(level===10?'Parangon astral atteint · Record '+hero.best+'/5':'Épreuve réussie · Évolution disponible'):'Touche la zone dorée 3 fois en 5 essais.'}</div>
  <div class="questbuttons"><button class="primary" id="cast">${done?'Rejouer':'Commencer'}</button><button id="ascend" ${level===10?'hidden':''} ${done?'':'disabled'}>Évoluer · ${cost()} <span class="coin"></span></button></div>
  <small class="questnote">Essais gratuits · Chaque réussite rapporte ${level+5} jetons · Touche Espace ou bouton</small></div>`;
  marks=[];display();$('#cast').onclick=action;$('#ascend').onclick=()=>{
   if(active||hero.cleared<level||level>=10)return;
   if(data.balance<cost())return notify('Il manque '+fmt(cost()-data.balance)+' jetons. Tu peux rejouer gratuitement.');
   data.balance-=cost();hero.level++;sfx('up');save();render();update()
  };
 }
 function display(){$('.marks').innerHTML=Array.from({length:5},(_,i)=>'<b class="'+(marks[i]===true?'yes':marks[i]===false?'no':'')+'">◆</b>').join('')}
 function move(now){
  const cycle=(now-start)/(1550-67*level);
  aim=100*(1-Math.abs(1-(cycle%2)));$('.meter i').style.left=aim+'%';
  frame=requestAnimationFrame(move)
 }
 function zone(){
  target=[56,29,71,40,65][marks.length]+(level%3-1)*6;
  half=15-.77*level;$('.zone').style.left=target-half+'%';$('.zone').style.width=2*half+'%';
 }
 function action(){
  let now=performance.now();if(now-last<175&&last)return;last=now;
  if(!active){
   active=true;marks=[];display();zone();start=now;move(now);$('#ascend').disabled=true;$('#cast').textContent='Canaliser';$('.hint').textContent='Appuie quand le repère traverse la zone dorée.';sfx('chip');return
  }
  let hit=Math.abs(aim-target)<=half;marks.push(hit);display();sfx(hit?'hit':'miss');
  $('.seal').animate([{filter:hit?'brightness(2)':'grayscale(1)'},{filter:'none'}],{duration:420});
  const count=marks.filter(Boolean).length;
  if(marks.length<5){zone();$('.hint').textContent=(hit?'Cristal capté':'Hors zone')+' · '+count+' sur 3 requis';return}
  cancelAnimationFrame(frame);active=false;const win=count>=3;
  if(win){hero.stars+=count;$(".questtop span").textContent="✦ "+hero.stars+" cristaux";data.balance+=level+5;hero.cleared=level;if(level===10)hero.best=Math.max(count,hero.best);save();update();sfx('win')}
  $('.hint').textContent=count+'/5 · '+(win?(level===10?'Sommet atteint ! ':'Épreuve réussie ! ')+'+'+(level+5)+' jetons':'Réessaie gratuitement');
  $('#cast').textContent='Rejouer';$('#ascend').disabled=hero.cleared<level
 }
 function key(e){if(e.code==='Space'&&!document.querySelector('dialog[open]')&&e.target.id!=='ascend'){e.preventDefault();if(!e.repeat)action()}}
 render();document.addEventListener('keydown',key);return ()=>{cancelAnimationFrame(frame);document.removeEventListener('keydown',key)}
}