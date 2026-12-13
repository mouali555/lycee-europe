const milestones=[1,2,4,6,8,10];
const star={
 ranks:['Vagabond','Éclaireur','Mercenaire','Paladin runique','Seigneur draconique','Parangon astral'],
 trials:['La clairière','Le gué oublié','Les deux lunes','Le col de verre','La cité enfouie','Les pierres chantantes','Le pic des brumes','Le cœur du dragon','La porte solaire','Le dernier astre'],
 emblem:`<svg viewBox="0 0 120 160" aria-hidden="true"><path fill="#b9f1ff" d="M60 0 111 70 60 160 9 70Z"/><path fill="#4375b6" d="M60 0 75 70 111 70Z"/><path fill="#346da3" d="M9 70 60 160 45 70Z"/><path fill="#76dcff" d="M60 0 45 70 75 70Z"/><path fill="#1d416b" d="M75 70 111 70 60 160Z"/><path fill="#4a98d9" d="M45 70 75 70 60 160Z"/><path fill="#fff" d="m45 70 15 -70 -9 66 24 4Z"/></svg>`
};
const phoenix={
 ranks:['Porte-braise','Invocateur','Alchimiste','Mage des flammes','Seigneur des cendres','Avatar du phénix'],
 trials:['La première étincelle','Les forges oubliées','La rivière de lave','Le grimoire ardent','Le cercle de suie','La pluie de braises','La nuit du volcan','La plume de feu','Le soleil écarlate','La renaissance du phénix'],
 emblem:`<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff5aa"/><stop offset=".45" stop-color="#ffac46"/><stop offset="1" stop-color="#ef4014"/></linearGradient><g id="wing"><path d="M99 130C51 107 17 74 5 19q17 24 54 41L45 28q43 29 54 102"/><path d="M76 124Q24 108 11 67q30 36 65 57m16 13q-44 1-68-29l68 29m5 5q-20 1-42 22l29-9-13 22q20-16 26-35"/></g></defs><g fill="url(#sun)"><use href="#wing"/><use href="#wing" transform="translate(200) scale(-1 1)"/><path d="M100 193Q76 154 92 116q10-24 0-48l-8-16 16 9 9-27 4 25 15 13-16-2q-6 10-1 35 15 50-11 88"/></g><path fill="#fff6c1" d="m100 105 8 25-8 22-8-22Z"/></svg>`
};
const fresh=()=>({level:1,cleared:0,stars:0,best:0});
function sprite(i){
 return '<span class="emberArt" style="--column:'+(i%3)+';--row:'+Math.floor(i/3)+'" role="img" aria-label="Kaël, '+phoenix.ranks[i]+'"></span>'
}
export function adventure({root,data,save,update,sfx,notify,fmt,fire}){
 const original=data.hero??=fresh(),unlocked=original.cleared>=10;
 const hero=fire?(data.phoenix??=fresh()):original;
 const story=fire?phoenix:star;
 const $=s=>root.querySelector(s);
 const cost=()=>20+10*globalLevel(),globalLevel=()=>hero.level+(fire?10:0);
 const steps=()=>milestones.findLastIndex(n=>hero.level>=n);
 const loot=()=>fire?'✧ '+hero.stars+' braises':'✦ '+hero.stars+' cristaux';
 let active=false,frame,aim=0,target=50,half=12,marks=[],last=-500,start=0;
 root.classList.toggle('fire',fire);
 function chapters(){
  return `<div class="chapters" aria-label="Chapitres">
   <a href="#aventure" aria-current="${fire?'false':'page'}"><b>I</b><span>Ascension astrale<small>Niveaux 1 à 10</small></span></a>
   <a href="#phenix" aria-current="${fire?'page':'false'}"><b>II</b><span>Le serment du phénix<small>Kaël · Nouveau héros · 11 à 20</small></span></a>
  </div>`
 }
 function portrait(rank,preview=false){
  const level=preview?10+milestones[rank]:globalLevel();
  return `<aside class="portrait">${fire?sprite(rank):'<img src="/nova/heros/'+(rank+1)+'.png" alt="'+story.ranks[rank]+'">'}
   <div class="heroname"><small>${fire?'KAËL · ':''}NIVEAU ${level} / ${fire?20:10}</small><h2>${story.ranks[rank]}</h2>
   <div class="steps">${Array.from({length:10},(_,i)=>'<i class="'+(level-(fire?10:0)>i?'lit':'')+'"></i>').join('')}</div></div></aside>`
 }
 function gallery(index=0){
  if(active)return;
  root.innerHTML=chapters()+portrait(index,true)+`<section class="quest gallery">
    <small>CHAPITRE II · NOUVEAU PERSONNAGE</small><h2>Kaël, fils des cendres</h2>
    <p>Le Parangon a rallumé les étoiles. À présent, Kaël doit ranimer le phénix sous le volcan. De la première étincelle au feu solaire, découvre ses six apparences.</p>
    <div class="forms">${milestones.map((n,i)=>`<button data-form="${i}" aria-label="Niveau ${10+n} · ${story.ranks[i]}" aria-pressed="${index===i}">${sprite(i)}<b>${10+n}</b></button>`).join('')}</div>
    <strong>${story.ranks[index]} · Niveau ${milestones[index]+10}</strong>
    <div class="unlock">${unlocked?'Ta progression avec Kaël est sauvegardée séparément.':'Réussis l’épreuve du niveau 10 avec le premier héros pour jouer avec Kaël.'}</div>
    <button class="primary" id="resume">${unlocked?'Jouer avec Kaël':'Reprendre le chapitre I'} →</button></section>`;
  root.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>{sfx('chip');gallery(+b.dataset.form);$('[aria-pressed=true]').focus({preventScroll:true})});
  $('#resume').onclick=()=>{if(unlocked)render();else location.hash='aventure'}
 }
 function render(){
  const level=hero.level,done=hero.cleared>=level;
  const final=level===10,next=final&&!fire;
  root.innerHTML=chapters()+portrait(steps())+`
   <div class="quest">
   <div class="questtop"><small>ÉPREUVE ${globalLevel()} / ${fire?20:10}</small><span>${loot()}</span></div>
   <h2>${story.trials[level-1]}</h2>
   <div class="seal"><div class="halo"></div>${story.emblem}</div>
   <div class="marks"></div><div class="meter"><div class="zone"></div><i></i></div>
   <div class="hint" role="status">${done?(final?(fire?'Phénix éveillé':'Kaël débloqué')+' · Record '+hero.best+'/5':'Épreuve réussie · Évolution disponible'):'Touche la zone dorée 3 fois en 5 essais.'}</div>
   <div class="questbuttons"><button class="primary" id="cast">${done?'Rejouer':'Commencer'}</button>
   <button id="ascend" ${final&&fire?'hidden':''} ${done?'':'disabled'}>${next?'Jouer avec Kaël →':'Évoluer · '+cost()+' <span class="coin"></span>'}</button></div>
   <small class="questnote">Essais gratuits · +${globalLevel()+5} jetons par réussite · Espace ou bouton</small>
   ${fire?'<button id="forms">Voir les six apparences de Kaël</button>':''}</div>`;
  marks=[];display();$('#cast').onclick=action;
  if(fire)$('#forms').onclick=()=>gallery(steps());
  $('#ascend').onclick=()=>{
   if(active||hero.cleared<level)return;
   if(next){location.hash='phenix';return}
   if(final)return;
   if(data.balance<cost())return notify('Il manque '+fmt(cost()-data.balance)+' jetons. Tu peux rejouer gratuitement.');
   data.balance-=cost();hero.level++;sfx('up');save();render();update()
  }
 }
 function display(){$('.marks').innerHTML=Array.from({length:5},(_,i)=>'<b class="'+(marks[i]===true?'yes':marks[i]===false?'no':'')+'">◆</b>').join('')}
 function move(now){
  const cycle=(now-start)/(fire?1130-32*hero.level:1550-67*hero.level);
  aim=100*(1-Math.abs(1-(cycle%2)));$('.meter i').style.left=aim+'%';
  frame=requestAnimationFrame(move)
 }
 function zone(){
  target=(fire?[35,73,28,63,45]:[56,29,71,40,65])[marks.length]+(hero.level%3-1)*6;
  half=fire?10-.4*hero.level:15-.77*hero.level;
  $('.zone').style.left=target-half+'%';$('.zone').style.width=2*half+'%';
 }
 function action(){
  let now=performance.now();if(now-last<175)return;last=now;
  if(!active){
   active=true;marks=[];display();zone();start=now;move(now);$('#ascend').disabled=true;
   if(fire)$('#forms').disabled=true;
   $('#cast').textContent=fire?'Embraser':'Canaliser';$('.hint').textContent='Appuie quand le repère traverse la zone dorée.';sfx('chip');return
  }
  let hit=Math.abs(aim-target)<=half;marks.push(hit);display();sfx(hit?'hit':'miss');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('.seal').animate([{filter:hit?'brightness(2)':'grayscale(1)'},{filter:'none'}],{duration:420});
  const count=marks.filter(Boolean).length;
  if(marks.length<5){zone();$('.hint').textContent=(hit?(fire?'Braise captée':'Cristal capté'):'Hors zone')+' · '+count+' sur 3 requis';return}
  cancelAnimationFrame(frame);active=false;const win=count>=3;
  const prize=globalLevel()+5;
  if(win){
   hero.stars+=count;$('.questtop span').textContent=loot();data.balance+=prize;hero.cleared=hero.level;
   if(hero.level===10)hero.best=Math.max(count,hero.best);
   save();update();sfx('win')
  }
  const msg=hero.level===10?(fire?'Phénix éveillé ! ':'Kaël débloqué ! '):'Épreuve réussie ! ';
  $('.hint').textContent=count+'/5 · '+(win?msg+'+'+prize+' jetons':'Réessaie gratuitement');
  $('#cast').textContent='Rejouer';$('#ascend').disabled=hero.cleared<hero.level;
  if(fire)$('#forms').disabled=false
 }
 function key(e){
  if(e.code!=='Space'||document.querySelector('dialog[open]')||!$('#cast')||['ascend','forms'].includes(e.target.id))return;
  e.preventDefault();if(!e.repeat)action()
 }
 if(fire&&!unlocked)gallery();else render();
 document.addEventListener('keydown',key);return ()=>{cancelAnimationFrame(frame);document.removeEventListener('keydown',key)}
}