import {studio} from './audio.js?v=2';import {adventure} from './astral.js?v=phenix1';let leave;
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],fmt=n=>n.toLocaleString('fr-FR'),icon=n=>'<svg class="icon" aria-hidden="true"><use href="/nova/icons.svg#'+n+'"/></svg>';
all('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
const names={roulette:'Roulette européenne',blackjack:'Blackjack',slots:'Super Fruits',aventure:'Ascension astrale',phenix:'Le serment du phénix'},values=[1,5,10,25,100],colors=['#32c89f','#4a99ff','#ae70ff','#ff506a','#ffbb49'];
const escapeHTML=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let data={balance:100,log:[]};
try{Object.assign(data,JSON.parse(localStorage.getItem('nova-v1')))}catch{}
const save=()=>{try{localStorage.setItem('nova-v1',JSON.stringify(data))}catch{}};
const rand=n=>{let v=new Uint32Array(1);do{crypto.getRandomValues(v)}while(v[0]>=4294967296-4294967296%n);return v[0]%n};
let game='',busy=false,unit=5,bets=[],previous=[],last=0,timer,status='',paid=0,hand=null;

function notify(text){$('#toast').textContent=text;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),2600)}
function modal(title,html){$('#modalName').textContent=title;$('#body').innerHTML=html;$('#modal').showModal()}
$('#close').onclick=()=>$('#modal').close();
$('#modal').onclick=e=>{if(e.target===$('#modal')&&e.clientX<$('#modal').getBoundingClientRect().left)$('#modal').close()};
const sfx=studio(data,save,modal,icon);
$('#wallet').onclick=$('#reset').onclick=()=>{
 if(busy||hand)return notify('Termine la manche en cours.');
 modal('Mes jetons','<h2 class="money">'+fmt(data.balance-total())+' jetons disponibles</h2><p>Le casino et l’aventure partagent le même solde sur ce navigateur. Les jetons sont gratuits et sans valeur monétaire. Une épreuve réussie rapporte des jetons même quand le solde est à zéro.</p><button id="refill" class="primary">Jouer à l’aventure</button>');
 $('#refill').onclick=()=>{$('#modal').close();location.hash='aventure'};
};

const rules={
 phenix:'<p>Kaël est le deuxième personnage de l’aventure. Il prend le relais au niveau 11 après ta victoire au niveau 10 du chapitre I. Son évolution et ses braises sont conservées séparément. Le solde de jetons est commun.</p><p>Appuie sur Embraser ou sur Espace au passage dans la zone dorée. Réussis 3 essais sur 5 pour gagner le numéro du niveau + 5 en jetons. Utilise tes jetons pour évoluer jusqu’au niveau 20.</p><p>Les six apparences de Kaël se débloquent aux niveaux 11, 12, 14, 16, 18 et 20. La galerie permet de les voir à tout moment.</p>',
 aventure:'<p>Appuie sur Commencer puis sur Canaliser ou Espace quand le trait blanc traverse la zone dorée. Il faut trois réussites en cinq essais.</p><p>Chaque épreuve réussie rapporte le niveau + 5 en jetons. Dépense des jetons pour passer au niveau suivant. Ton apparence change aux niveaux 2, 4, 6, 8 et 10.</p><p>Réussis le niveau 10 pour débloquer gratuitement Kaël, le deuxième personnage, au chapitre II. Les essais sont gratuits. La progression reste sur cet appareil.</p>',
 roulette:'<p>Choisis un jeton, puis touche une ou plusieurs cases du tapis. Chaque pression ajoute un jeton. La roue va de 0 à 36.</p><dl><dt>Numéro seul, y compris le zéro</dt><dd>×36</dd><dt>Douzaine ou colonne</dt><dd>×3</dd><dt>Rouge, noir, pair, impair, 1–18 ou 19–36</dt><dd>×2</dd></dl><p>Le zéro est vert. Quand le 0 sort, seuls les paris qui le couvrent gagnent. Les mises combinées couvrent 2, 3, 4 ou 6 numéros et rendent respectivement 18, 12, 9 ou 6 fois la mise. Les gains affichés incluent la mise gagnante. « Rejouer » replace les mises du dernier tour.</p>',
 blackjack:'<p>Approche-toi de 21 sans dépasser. Les figures valent 10, un as vaut 1 ou 11. La banque tire jusqu’à 17 et reste sur tout 17.</p><dl><dt>Blackjack en deux cartes</dt><dd>×2,5</dd><dt>Victoire</dt><dd>×2</dd><dt>Égalité</dt><dd>×1</dd></dl><p>Les gains incluent la mise. Un blackjack naturel bat un 21 en plusieurs cartes. Six jeux de 52 cartes sont mélangés à chaque manche. La banque vérifie le blackjack dès la donne. Double sur deux cartes pour recevoir une seule carte. Sépare une paire de même rang une fois, avec une seconde mise. Après séparation, un 21 paie comme une victoire ordinaire. Une seule carte par as séparé. Sans assurance ni abandon.</p>',
 slots:'<p>Les trois rouleaux s’arrêtent indépendamment sur un symbole parmi six, avec la même probabilité. Seule la ligne centrale compte. Retour théorique de cette machine sur les 216 combinaisons équiprobables : 94,44 %.</p><dl><dt>Trois 7</dt><dd>×30</dd><dt>Trois diamants</dt><dd>×15</dd><dt>Trois autres symboles identiques</dt><dd>×6</dd><dt>Exactement deux symboles identiques</dt><dd>×1,5</dd></dl><p>Les gains affichés incluent la mise.</p>'
};
$('#rules').onclick=()=>modal(names[game],rules[game]);
$('#history').onclick=()=>modal('Historique',data.log.length?'<p>Les 60 dernières manches sur ce navigateur. Les montants indiquent le résultat net.</p>'+data.log.map(o=>'<div class="record"><div><b>'+names[o.g]+'</b><small>'+new Date(o.t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+' · '+escapeHTML(o.result)+' · Mise '+fmt(o.bet)+'</small></div><b class="'+(o.win>o.bet?'green':'')+'">'+(o.win>o.bet?'+':'')+fmt(o.win-o.bet)+'</b></div>').join(''):'<p>Les résultats de tes manches apparaîtront ici.</p>');
function settle(bet,win,result){
 delete data.pending;data.balance+=win;last=win;data.log.unshift({g:game,t:Date.now(),result,bet,win});data.log=data.log.slice(0,60);save();
 sfx(win>bet?'win':win===bet?'draw':'lose');
 $('#live').textContent=result+' · Gain '+fmt(win);
}
const reds=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),color=n=>n===0?'emerald':reds.has(n)?'red':'black',table={};
function field(id,label,x,y,w,h,cls,mult,hit){
 table[id]={mult,hit};let b=document.createElement('button');b.dataset.id=id;b.className=cls;b.style.gridArea=y+' / '+x+' / span '+h+' / span '+w;b.innerHTML=label+'<em></em>';
 b.onclick=()=>{if(busy)return;if(total()+unit>data.balance)return notify('Solde insuffisant · Essaie l’aventure gratuite');
 bets.push({id,v:unit});status='';sfx('chip');update()};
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
 all('.chip').forEach(b=>b.onclick=()=>{if(!busy&&!hand){unit=+b.dataset.unit;sfx('chip');update()}})
}
function update(){
 if(game==='blackjack')extra();
 $('#bank').textContent=fmt(data.balance-(game==='roulette'?total():0));$('#stake').textContent=fmt(game==='roulette'?(busy?paid:total()):hand?hand.bet+(hand.pending?unit:hand.first?.bet||0):unit);$('#won').textContent=fmt(last);
 all('.chip').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.unit===unit);b.disabled=busy||!!hand});
 const action=$('#go'),alt=$('#secondary');action.disabled=busy;alt.hidden=false;
 all('nav button').forEach(b=>b.setAttribute('aria-current',(game===b.dataset.game||game==='phenix'&&b.dataset.game==='aventure')?'page':'false'));
 if(game==='roulette'){
  $('#state').textContent=busy?'La roue tourne…':status||'Mises ouvertes';$('#state').className='state'+(busy?' spinning':'');
  $('#recent').innerHTML='<small>Derniers numéros</small>'+(data.log.some(o=>o.g==='roulette')?data.log.filter(o=>o.g==='roulette').slice(0,7).map(o=>'<b class="'+color(Number(o.n))+'">'+escapeHTML(o.n)+'</b>').join(''):'<span>—</span>');
  const totals={};for(const b of busy?previous:bets)totals[b.id]=(totals[b.id]||0)+b.v;
  displayGroups(totals);all('#grid button').forEach(b=>{let v=totals[b.dataset.id];b.disabled=busy;b.classList.toggle('bet',!!v);b.lastElementChild.textContent=v?fmt(v):''});
  $('#undo').disabled=$('#clear').disabled=busy||!bets.length;
  alt.innerHTML=icon('rotate-ccw')+'Rejouer';alt.disabled=busy||!previous.length||!!bets.length;
  action.innerHTML=icon('play')+(busy?'En cours…':'Lancer la bille');action.disabled=busy;
 }else if(game==='blackjack'){
  alt.hidden=!hand;alt.disabled=busy;alt.innerHTML='Rester';action.innerHTML=hand?'Tirer une carte':icon('layers')+'Distribuer'
 }else{alt.hidden=true;action.innerHTML=icon('play')+(busy?'En cours…':'Lancer les rouleaux')}
}
$('#undo').onclick=()=>{bets.pop();sfx('chip');update()};$('#clear').onclick=()=>{bets=[];sfx('chip');update()};
$('#secondary').onclick=()=>{if(busy)return;if(hand)return finishHand();if(game==='roulette'&&!bets.length){
 if(previous.reduce((v,b)=>v+b.v,0)>data.balance)return notify('Solde insuffisant');
 bets=previous.slice();status='';update()
}};
const wheel=import('./wheel.js?v=mat').then(m=>m.init($('#wheel'))).catch(()=>null);
async function spin(){
 if(!bets.length)return notify('Touche une case du tapis pour placer ta mise.');
 const n=rand(37);paid=total();busy=true;previous=bets;bets=[];data.balance-=paid;$('#odds').textContent='';update();
 let win=previous.reduce((v,b)=>v+(table[b.id].hit(n)?b.v*table[b.id].mult:0),0);
 data.pending={g:game,t:Date.now(),result:'N° '+n,bet:paid,win,n};save();sfx('wheel');
 try{const run=await wheel;if(!run)throw Error();await run(n)}catch{notify('Animation indisponible sur cet appareil')}
 settle(paid,win,'N° '+n);data.log[0].n=n;save();
 status=n+' '+(n===0?'vert':reds.has(n)?'rouge':'noir')+(win?' · Gain '+fmt(win):' · Aucun gain');
 busy=false;update()
}
function showGame(next){
 if(!Object.prototype.hasOwnProperty.call(names,next))next='roulette';if(next===game)return;
 if(busy||hand){notify('Termine la manche avant de changer de table.');history.replaceState(null,'','#'+game);return}
 if(game==='roulette'&&bets.length){bets=[];notify('Mises non jouées rendues au solde.')}const picker=$('#chips');game=next;last=data.log.find(o=>o.g===game)?.win||0;$('#title').innerHTML=names[game]+(game==='roulette'?'<span class="badge">3D</span>':'');
 leave?.();leave=null;
 const adventureOn=game==='aventure'||game==='phenix';$('#astral').hidden=!adventureOn;$('.bar').hidden=adventureOn;
 $('#roulette').hidden=game!=='roulette';$('#other').hidden=game==='roulette'||adventureOn;
 if(adventureOn){$('.stakes').prepend(picker);$('#other').innerHTML='';leave=adventure({fire:game==='phenix',root:$('#astral'),data,save,update,sfx,notify,fmt});update();return}
 $('#astral').innerHTML='';
 if(game==='roulette')$('#other').innerHTML='';
 else{
  $('#other').innerHTML='<div id="playfield" class="'+game+'"></div><div id="extras" hidden></div><div id="otherchips"></div>';
  if(game==='blackjack')cards();else slots()
 }
 $(game==='roulette'?'.stakes':'#otherchips').prepend(picker);update()
}
all('nav button').forEach(b=>b.onclick=()=>{location.hash=b.dataset.game});
window.onhashchange=()=>showGame(location.hash.slice(1));
$('#go').onclick=()=>{
 if(busy)return;
 if(game==='roulette')return spin();
 if(!hand&&unit>data.balance)return notify('Solde insuffisant · Essaie l’aventure gratuite');
 if(game==='slots')return roll();
 if(!hand)return deal();hand.you.push(hand.deck.pop());sfx('card');if(score(hand.you)>=21)finishHand();else{save();cards(hand,true);update()}
};
function score(list){let t=0,a=0;for(let c of list){let n=c%13;t+=Math.min(n+1,10);if(!n)a++}return a&&t<=11?t+10:t}
function cards(h,hide=false,msg='Choisis ta mise et distribue les cartes'){
 const card=c=>{if(c===-1)return '<div class="card back"></div>';let s='♠♥♦♣'[Math.floor(c/13)],v=['A',2,3,4,5,6,7,8,9,10,'V','D','R'][c%13];return '<div class="card '+('♥♦'.includes(s)?'pink':'')+'"><b>'+v+'</b><span>'+s+'</span><b>'+v+'</b></div>'};
 const line=(name,cs,hidden)=>'<div class="hand" style="--cards:'+cs.length+'"><strong>'+name+' <b>'+(hidden?'?':score(cs))+'</b></strong><div>'+cs.map(card).join('')+'</div></div>';
 $('#playfield').innerHTML=h?line('Banque',hide?[h.bank[0],-1]:h.bank,hide)+'<div class="message">'+(hide?(h.pending?'Main 1 / 2 · Tirer ou rester ?':h.first?'Main 2 / 2 · Première main à '+score(h.first.you):'Tirer ou rester ?'):msg)+'</div>'+line('Toi',h.you):'<div class="fan">'+[11,0,25].map(card).join('')+'</div><h2>Blackjack</h2><div class="message">'+msg+'</div>'
}
function extra(){
 const box=$('#extras');box.innerHTML='';box.hidden=true;
 if(!hand)return;
 const pair=hand.you.length===2,canSplit=pair&&!hand.split&&hand.you[0]%13===hand.you[1]%13;
 const funds=data.balance>=hand.bet;
 if(!pair)return;
 box.hidden=false;box.innerHTML='<button id="double" '+(funds?'':'disabled')+'>Doubler</button>'+(canSplit?'<button id="split" '+(funds?'':'disabled')+'>Séparer</button>':'');
 $('#double').onclick=()=>{data.balance-=hand.bet;hand.bet*=2;hand.you.push(hand.deck.pop());sfx('card');finishHand()};
 if(canSplit)$('#split').onclick=()=>{
  data.balance-=hand.bet;hand.split=true;hand.pending=[hand.you.pop(),hand.deck.pop()];hand.you.push(hand.deck.pop());hand.aces=hand.you[0]%13===0;
  sfx('card',2);if(hand.aces||score(hand.you)===21)return finishHand();
  save();cards(hand,true);update()
 }
}
function deal(){
 const deck=Array.from({length:312},(_,i)=>i%52);
 for(let i=deck.length-1;i>0;i--){let j=rand(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
 const a=deck.pop(),b=deck.pop();
 hand={deck,you:[a,deck.pop()],bank:[b,deck.pop()],bet:unit};data.balance-=unit;data.active=hand;sfx('card',4);
 if(score(hand.you)===21||score(hand.bank)===21)return finishHand();
 save();cards(hand,true);update()
}
function finishHand(){
 if(hand.pending){
  hand.first={you:hand.you,bet:hand.bet};hand.you=hand.pending;delete hand.pending;
  if(!hand.aces&&score(hand.you)!==21){save();cards(hand,true);update();return}
 }
 const {you,bank,deck,bet,first}=hand;
 const hands=first?[first,{you,bet}]:[{you,bet}],natural=!first&&score(you)===21&&you.length===2;
 if(!natural&&hands.some(h=>score(h.you)<=21))while(score(bank)<17)bank.push(deck.pop());
 const d=score(bank),dealerBJ=d===21&&bank.length===2;
 let wager=0,win=0;
 const results=hands.map(h=>{
  const p=score(h.you),m=p>21?0:natural?(dealerBJ?1:2.5):dealerBJ?0:d>21||p>d?2:p===d?1:0;
  wager+=h.bet;win+=m*h.bet;
  const label=m===2.5?'Blackjack !':m===2?'Victoire':m===1?'Égalité':p>21?'Dépassé':'Perdu';
  return first?p+' · '+label:label
 });
 let msg=results.join(' / ');
 sfx('card',bank.length-1);cards(hand,false,msg+(win?' · Retour '+fmt(win):''));hand=null;delete data.active;settle(wager,win,msg);update()
}
const fruits=['7','💎','🍒','🍋','🍇','🍉'];
function slots(){$('#playfield').innerHTML='<div class="fruitlogo">SUPER <b>FRUITS</b></div><div class="machine">'+[2,0,1].map(n=>'<div class="reel"><span>'+fruits[n]+'</span></div>').join('')+'</div><div id="slotstatus" class="message">Aligne trois 7 pour gagner 30 fois ta mise</div>'}
async function roll(){
 busy=true;data.balance-=unit;sfx('roll');update();$('#slotstatus').textContent='Les rouleaux tournent…';
 let a=Array.from({length:3},()=>rand(6));
 let k=new Set(a).size,m=k===1?(a[0]===0?30:a[0]===1?15:6):k===2?1.5:0;
 data.pending={g:game,t:Date.now(),result:a.map(v=>fruits[v]).join(' '),bet:unit,win:unit*m};save();
 const reels=all('.reel');let run=reels.map(e=>{e.classList.add('rolling');return setInterval(()=>e.firstElementChild.textContent=fruits[rand(6)],100)});
 for(let i=0;i<3;i++){await new Promise(r=>setTimeout(r,i?390:770));clearInterval(run[i]);reels[i].classList.remove('rolling');reels[i].firstElementChild.textContent=fruits[a[i]];sfx('reel',i)}

 $('#slotstatus').textContent=m?'Gain de '+fmt(unit*m)+' jetons':'Aucun gain';
 settle(unit,unit*m,a.map(v=>fruits[v]).join(' '));busy=false;update()
}
let code='';
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('#modal').open)return;
 if(e.key.length!==1||e.key===' ')return;
 code=(code+e.key.toLowerCase()).slice(-5);
 if(code!=='ramig')return;
 code='';
 if(busy||hand)return notify('Termine la manche avant de modifier le solde.');
 modal('Admin local','<p>Jetons fictifs sur cet appareil uniquement.</p><form id="credit"><label>Quantité à ajouter<input type="number" step="1" min="1" max="1000000000000" required id="amount" value="1000"></label><button class="primary">Créditer mon solde</button></form>');
 $('#amount').select();$('#credit').onsubmit=e=>{e.preventDefault();const n=Number($('#amount').value);if(!Number.isSafeInteger(n)||n<=0||data.balance+n>1e13)return notify('Montant trop élevé');data.balance+=n;save();update();$('#modal').close();sfx('chip');notify('+'+fmt(n)+' jetons')}
});
const groups={'Cheval':[],'Transversale':[[0,1,2],[0,2,3]],'Carré':[[0,1,2,3]],'Sixain':[]};
for(let i=1;i<=3;i++)groups.Cheval.push([0,i]);
for(let i=1;i<=36;i++){
 if(i%3)groups.Cheval.push([i,i+1]);if(i<=33)groups.Cheval.push([i,i+3]);
 if(i%3&&i<=33)groups['Carré'].push([i,i+1,i+3,i+4]);
 if(i%3===1){groups.Transversale.push([i,i+1,i+2]);if(i<=31)groups.Sixain.push([i,i+1,i+2,i+3,i+4,i+5])}
}
for(const [kind,sets] of Object.entries(groups))for(const set of sets)table[set.join('-')]={mult:36/set.length,hit:n=>set.includes(n),kind};
$('#combos').onclick=()=>{
 if(busy)return;
 modal('Mises combinées','<label>Type de pari<select id="kind">'+Object.keys(groups).map(k=>'<option>'+k+'</option>').join('')+'</select></label><label>Numéros<select id="set"></select></label><button class="primary" id="place"></button>');
 $('#kind').onchange=()=>{
 const sets=groups[$('#kind').value];$('#set').innerHTML=sets.map(s=>'<option>'+s.join('-')+'</option>').join('');$('#place').textContent='Miser '+unit+' · Retour ×'+36/sets[0].length};
 $('#kind').onchange();$('#place').onclick=()=>{
  if(total()+unit>data.balance){$('#modal').close();return notify('Solde insuffisant')}
  bets.push({id:$('#set').value,v:unit});status='';$('#modal').close();sfx('chip');update()
 }
};
function displayGroups(totals){
 $('#combos').disabled=busy;$('#groups').innerHTML='';
 for(const [id,v] of Object.entries(totals))if(table[id].kind){
  const b=document.createElement('button');b.textContent=id+' · '+fmt(v)+(busy?'':' ×');b.disabled=busy;b.onclick=()=>{bets=bets.filter(o=>o.id!==id);update()};$('#groups').append(b)
 }
}
if(data.pending){data.balance+=data.pending.win;data.log.unshift(data.pending);data.log=data.log.slice(0,60);delete data.pending;save()}
chips();if(data.active){history.replaceState(null,'','#blackjack');showGame('blackjack');hand=data.active;cards(hand,true);update()}else showGame(location.hash.slice(1))