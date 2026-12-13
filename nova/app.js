const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],fmt=n=>n.toLocaleString('fr-FR'),icon=n=>'<svg class="icon" aria-hidden="true"><use href="/nova/icons.svg#'+n+'"/></svg>';
all('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
const names={roulette:'Roulette européenne',blackjack:'Blackjack',slots:'Super Fruits'},values=[5,10,25,100,500],colors=['#32c89f','#4a99ff','#ae70ff','#ff506a','#ffbb49'];
const escapeHTML=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let data={balance:10000,log:[],sound:false};
try{Object.assign(data,JSON.parse(localStorage.getItem('nova-v1')))}catch{}
const save=()=>{try{localStorage.setItem('nova-v1',JSON.stringify(data))}catch{}};
const rand=n=>{let v=new Uint32Array(1);do{crypto.getRandomValues(v)}while(v[0]>=4294967296-4294967296%n);return v[0]%n};
let game='',busy=false,unit=25,bets=[],previous=[],last=0,audio,timer,status='',paid=0,hand=null;
function tone(f=540,len=.07,vol=.06){
 if(!data.sound)return;
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();const a=audio.createOscillator(),v=audio.createGain();a.type='sine';a.frequency.value=f;a.connect(v);v.connect(audio.destination);v.gain.value=vol;v.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+len);a.start();a.stop(audio.currentTime+len)}catch{}
}
function notify(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),2600)}
function modal(title,html){$('#modalName').textContent=title;$('#body').innerHTML=html;$('#modal').showModal()}
$('#close').onclick=()=>$('#modal').close();
$('#modal').onclick=e=>{if(e.target===$('#modal')&&e.clientX<$('#modal').getBoundingClientRect().left)$('#modal').close()};
function sound(){$('#sound').innerHTML=icon(data.sound?'volume-2':'volume-x');$('#sound').setAttribute('aria-label',data.sound?'Couper le son':'Activer le son')}
$('#sound').onclick=()=>{data.sound=!data.sound;save();sound();tone()};sound();
$('#wallet').onclick=$('#reset').onclick=()=>{
 if(busy||hand)return notify('Termine la manche en cours.');
 modal('Mes jetons','<p>Solde actuel</p><h2 class="money">'+fmt(data.balance)+' jetons</h2><p>Les jetons sont gratuits, sans valeur monétaire et utilisables sur ce navigateur. Impossible de les acheter ou de les échanger.</p><button id="refill" class="primary">Ajouter 1 000 jetons gratuits</button>');
 $('#refill').onclick=()=>{data.balance+=1000;save();update();$('#modal').close();notify('1 000 jetons ajoutés')};
};
const rules={
 roulette:'<p>Choisis un jeton, puis touche une ou plusieurs cases du tapis. Chaque pression ajoute un jeton. La roue va de 0 à 36.</p><dl><dt>Numéro seul, y compris le zéro</dt><dd>×36</dd><dt>Douzaine ou colonne</dt><dd>×3</dd><dt>Rouge, noir, pair, impair, 1–18 ou 19–36</dt><dd>×2</dd></dl><p>Le zéro est vert. Seul un pari sur le 0 gagne quand il sort. Les gains affichés incluent la mise gagnante. « Rejouer » replace les mises du dernier tour.</p>',
 blackjack:'<p>Approche-toi de 21 sans dépasser. Les figures valent 10, un as vaut 1 ou 11. La banque tire jusqu’à 17 et reste sur tout 17.</p><dl><dt>Blackjack en deux cartes</dt><dd>×2,5</dd><dt>Victoire</dt><dd>×2</dd><dt>Égalité</dt><dd>×1</dd></dl><p>Les gains incluent la mise. Un blackjack naturel bat un 21 en plusieurs cartes. Un jeu de 52 cartes est mélangé à chaque manche. Partie simplifiée sans séparation ni doublement.</p>',
 slots:'<p>Les trois rouleaux s’arrêtent indépendamment sur un symbole parmi six, avec la même probabilité. Seule la ligne centrale compte.</p><dl><dt>Trois 7</dt><dd>×30</dd><dt>Trois diamants</dt><dd>×15</dd><dt>Trois autres symboles identiques</dt><dd>×6</dd><dt>Exactement deux symboles identiques</dt><dd>×1,5</dd></dl><p>Les gains affichés incluent la mise.</p>'
};
$('#rules').onclick=()=>modal(names[game],rules[game]);
$('#history').onclick=()=>modal('Historique',data.log.length?'<p>Les 60 dernières manches sur ce navigateur. Les montants indiquent le résultat net.</p>'+data.log.map(o=>'<div class="record"><div><b>'+names[o.g]+'</b><small>'+new Date(o.t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+' · '+escapeHTML(o.result)+' · Mise '+fmt(o.bet)+'</small></div><b class="'+(o.win>o.bet?'green':'')+'">'+(o.win>o.bet?'+':'')+fmt(o.win-o.bet)+'</b></div>').join(''):'<p>Les résultats de tes manches apparaîtront ici.</p>');
function settle(bet,win,result){
 data.balance+=win;last=win;data.log.unshift({g:game,t:Date.now(),result,bet,win});data.log=data.log.slice(0,60);save();
 if(win){[523,659,784].forEach((n,i)=>setTimeout(()=>tone(n,.3),i*90))}else tone(227,.22);
 $('#live').textContent=result+' · Gain '+fmt(win);
}
const reds=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),color=n=>n===0?'emerald':reds.has(n)?'red':'black',table={};
function field(id,label,x,y,w,h,cls,mult,hit){
 table[id]={mult,hit};let b=document.createElement('button');b.dataset.id=id;b.className=cls;b.style.gridArea=y+' / '+x+' / span '+h+' / span '+w;b.innerHTML=label+'<em></em>';
 b.onclick=()=>{if(busy)return;if(total()+unit>data.balance)return notify('Solde insuffisant · Ajoute des jetons avec le bouton +');
 bets.push({id,v:unit});status='';tone(880);update()};
 b.onmouseenter=b.onfocus=()=>{if(!busy){$('#odds').textContent='Retour ×'+mult;all('#grid .number').forEach(e=>e.classList.toggle('highlight',hit(+e.dataset.id)))}};
 b.onmouseleave=b.onblur=()=>{$('#odds').textContent='';all('.highlight').forEach(e=>e.classList.remove('highlight'))};
 $('#grid').append(b)
}
field('0','0',1,1,1,3,'number emerald',36,n=>n===0);
for(let n=1;n<37;n++)field(String(n),n,2+Math.floor((n-1)/3),3-(n-1)%3,1,1,'number '+color(n),36,v=>v===n);
for(let i=0;i<3;i++){
 field('c'+i,'2:1',14,i+1,1,1,'column',3,n=>n>0&&(n-1)%3===2-i);
 field('d'+i,['1 – 12','13 – 24','25 – 36'][i],2+i*4,4,4,1,'outside',3,n=>n>i*12&&n<=12*(i+1))
}
['1 – 18','Pair','Rouge','Noir','Impair','19 – 36'].forEach((k,i)=>field('s'+i,k,2+2*i,5,2,1,'outside '+(i===2?'red':i===3?'black':''),2,n=>n!==0&&[n<=18,n%2===0,reds.has(n),!reds.has(n),n%2===1,n>18][i]));
function total(){return bets.reduce((v,b)=>v+b.v,0)}
function chips(){
 $('#chips').innerHTML=values.map((v,i)=>'<button class="chip" style="--chip:'+colors[i]+'" data-unit="'+v+'" aria-label="'+v+' jetons"><b>'+v+'</b></button>').join('');
 all('.chip').forEach(b=>b.onclick=()=>{if(!busy&&!hand){unit=+b.dataset.unit;tone(700);update()}})
}
function update(){
 $('#bank').textContent=fmt(data.balance-(game==='roulette'?total():0));$('#stake').textContent=fmt(game==='roulette'?(busy?paid:total()):hand?hand.bet:unit);$('#won').textContent=fmt(last);
 all('.chip').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.unit===unit);b.disabled=busy||!!hand});
 const action=$('#go'),alt=$('#secondary');action.disabled=busy;alt.hidden=false;
 all('nav button').forEach(b=>b.setAttribute('aria-current',game===b.dataset.game?'page':'false'));
 if(game==='roulette'){
  $('#state').textContent=busy?'La roue tourne…':status||'Mises ouvertes';$('#state').className='state'+(busy?' spinning':'');
  $('#recent').innerHTML='<small>Derniers numéros</small>'+(data.log.some(o=>o.g==='roulette')?data.log.filter(o=>o.g==='roulette').slice(0,7).map(o=>'<b class="'+color(Number(o.n))+'">'+escapeHTML(o.n)+'</b>').join(''):'<span>—</span>');
  const totals={};for(const b of busy?previous:bets)totals[b.id]=(totals[b.id]||0)+b.v;
  all('#grid button').forEach(b=>{let v=totals[b.dataset.id];b.disabled=busy;b.classList.toggle('bet',!!v);b.lastElementChild.textContent=v?fmt(v):''});
  $('#undo').disabled=$('#clear').disabled=busy||!bets.length;
  alt.innerHTML=icon('rotate-ccw')+'Rejouer';alt.disabled=busy||!previous.length||!!bets.length;
  action.innerHTML=icon('play')+(busy?'En cours…':'Lancer la bille');action.disabled=busy;
 }else if(game==='blackjack'){
  alt.hidden=!hand;alt.disabled=busy;alt.innerHTML='Rester';action.innerHTML=hand?'Tirer une carte':icon('layers')+'Distribuer'
 }else{alt.hidden=true;action.innerHTML=icon('play')+(busy?'En cours…':'Lancer les rouleaux')}
}
$('#undo').onclick=()=>{bets.pop();update()};$('#clear').onclick=()=>{bets=[];update()};
$('#secondary').onclick=()=>{if(busy)return;if(hand)return finishHand();if(game==='roulette'&&!bets.length){
 if(previous.reduce((v,b)=>v+b.v,0)>data.balance)return notify('Solde insuffisant');
 bets=previous.slice();status='';update()
}};
const wheel=import('./wheel.js?v=mat').then(m=>m.init($('#wheel'))).catch(()=>null);
async function spin(){
 if(!bets.length)return notify('Touche une case du tapis pour placer ta mise.');
 const n=rand(37);paid=total();busy=true;previous=bets;bets=[];data.balance-=paid;$('#odds').textContent='';update();
 let tick=0;let interval=setInterval(()=>{tone(890-(tick++%9)*30,.04,.021)},110);
 try{const run=await wheel;if(!run)throw Error();await run(n)}catch{notify('Animation indisponible sur cet appareil')}finally{clearInterval(interval)}
 let win=previous.reduce((v,b)=>v+(table[b.id].hit(n)?b.v*table[b.id].mult:0),0);
 settle(paid,win,'N° '+n);data.log[0].n=n;save();
 status=n+' '+(n===0?'vert':reds.has(n)?'rouge':'noir')+(win?' · Gain '+fmt(win):' · Aucun gain');
 busy=false;update()
}
function showGame(next){
 if(!Object.prototype.hasOwnProperty.call(names,next))next='roulette';if(next===game)return;
 if(busy||hand){notify('Termine la manche avant de changer de table.');history.replaceState(null,'','#'+game);return}
 if(game==='roulette'&&bets.length){bets=[];notify('Mises non jouées rendues au solde.')}const picker=$('#chips');game=next;last=data.log.find(o=>o.g===game)?.win||0;$('#title').innerHTML=names[game]+(game==='roulette'?'<span class="badge">3D</span>':'');
 $('#roulette').hidden=game!=='roulette';$('#other').hidden=game==='roulette';
 if(game==='roulette')$('#other').innerHTML='';
 else{
  $('#other').innerHTML='<div id="playfield" class="'+game+'"></div><div id="otherchips"></div>';
  if(game==='blackjack')cards();else slots()
 }
 $(game==='roulette'?'.stakes':'#otherchips').prepend(picker);update()
}
all('nav button').forEach(b=>b.onclick=()=>{location.hash=b.dataset.game});
window.onhashchange=()=>showGame(location.hash.slice(1));
$('#go').onclick=()=>{
 if(busy)return;
 if(game==='roulette')return spin();
 if(!hand&&unit>data.balance)return notify('Solde insuffisant · Ajoute des jetons avec le bouton +');
 if(game==='slots')return roll();
 if(!hand)return deal();hand.you.push(hand.deck.pop());save();tone();if(score(hand.you)>=21)finishHand();else cards(hand,true)
};
function score(list){let t=0,a=0;for(let c of list){let n=c%13;t+=Math.min(n+1,10);if(!n)a++}return a&&t<=11?t+10:t}
function cards(h,hide=false,msg='Choisis ta mise et distribue les cartes'){
 const card=c=>{if(c===-1)return '<div class="card back"></div>';let s='♠♥♦♣'[Math.floor(c/13)],v=['A',2,3,4,5,6,7,8,9,10,'V','D','R'][c%13];return '<div class="card '+('♥♦'.includes(s)?'pink':'')+'"><b>'+v+'</b><span>'+s+'</span><b>'+v+'</b></div>'};
 const line=(name,cs,hidden)=>'<div class="hand" style="--cards:'+cs.length+'"><strong>'+name+' <b>'+(hidden?'?':score(cs))+'</b></strong><div>'+cs.map(card).join('')+'</div></div>';
 $('#playfield').innerHTML=h?line('Banque',hide?[h.bank[0],-1]:h.bank,hide)+'<div class="message">'+(hide?'Tirer ou rester ?':msg)+'</div>'+line('Toi',h.you):'<div class="fan">'+[11,0,25].map(card).join('')+'</div><h2>Blackjack</h2><div class="message">'+msg+'</div>'
}
function deal(){
 const deck=Array.from({length:52},(_,i)=>i);
 for(let i=51;i>0;i--){let j=rand(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
 hand={deck,you:[deck.pop(),deck.pop()],bank:[deck.pop(),deck.pop()],bet:unit};data.balance-=unit;data.active=hand;save();tone();
 if(score(hand.you)===21||score(hand.bank)===21)return finishHand();
 cards(hand,true);update()
}
function finishHand(){
 let {you,bank,deck,bet}=hand;let p=score(you),natural=p===21&&you.length===2;
 if(p<=21&&!natural)while(score(bank)<17)bank.push(deck.pop());
 let d=score(bank),m=p>21?0:natural?(d===21?1:2.5):d>21||p>d?2:p===d?1:0;
 let msg=m===2.5?'Blackjack !':m===2?'Victoire !':m===1?'Égalité':p>21?'Tu dépasses 21':'La banque gagne';
 cards(hand,false,msg+(m?' · '+fmt(m*bet)+' jetons':''));hand=null;delete data.active;settle(bet,m*bet,msg);update()
}
const fruits=['7','💎','🍒','🍋','🍇','🍉'];
function slots(){$('#playfield').innerHTML='<div class="fruitlogo">SUPER <b>FRUITS</b></div><div class="machine">'+[2,0,1].map(n=>'<div class="reel"><span>'+fruits[n]+'</span></div>').join('')+'</div><div id="slotstatus" class="message">Aligne trois 7 pour gagner 30 fois ta mise</div>'}
async function roll(){
 busy=true;data.balance-=unit;update();$('#slotstatus').textContent='Les rouleaux tournent…';
 let a=Array.from({length:3},()=>rand(6));
 const reels=all('.reel');let run=reels.map(e=>{e.classList.add('rolling');return setInterval(()=>e.firstElementChild.textContent=fruits[rand(6)],100)});
 for(let i=0;i<3;i++){await new Promise(r=>setTimeout(r,i?390:770));clearInterval(run[i]);reels[i].classList.remove('rolling');reels[i].firstElementChild.textContent=fruits[a[i]];tone(410+i*120,.22)}
 let k=new Set(a).size,m=k===1?(a[0]===0?30:a[0]===1?15:6):k===2?1.5:0;
 $('#slotstatus').textContent=m?'Gain de '+fmt(unit*m)+' jetons':'Aucun gain';
 settle(unit,unit*m,a.map(v=>fruits[v]).join(' '));busy=false;update()
}
chips();if(data.active){history.replaceState(null,'','#blackjack');showGame('blackjack');hand=data.active;cards(hand,true);update()}else showGame(location.hash.slice(1))