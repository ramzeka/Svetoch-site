'use strict';
const hunters = [
  ['priest','Священник','Поддержка','Освящение','Благословляет отряд. Пока действует «Освящение», атаки союзников поджигают нечисть.',46,'Мои молитвы с вами'],
  ['guard','Дозорный','Защита','Провокация фонаря','Отвлекает нечисть светом фонаря и принимает удар на себя, пока отряд чинит светоч.',46,'На свет, твари! Я здесь!'],
  ['mage','Оккультистка','Дальний бой','Печать','Ставит на земле печать. Враги внутри круга замедляются и получают урон.',52,'Начнём кошмар'],
  ['sister','Чумная сестра','Лечение','Помощь сестры','Связывает себя с союзником лечебной нитью. Может поднять павшего на расстоянии.',46,'Смерть подождёт'],
  ['huntsman','Егерь','Средняя дистанция','Магические патроны','Двумя выстрелами пробивает ряды нечисти. Егеря можно нанять в лагере у Алтаря обетов.',45,'Хм']
];

const shotPaths = {
  "depot": "assets/history/night-line/depot.webp",
  "machine": "assets/history/night-line/machine.webp",
  "boss": "assets/night/boss.webp",
  "boiler": "assets/night/boiler.webp",
  "solo": "assets/history/night-line/boiler.webp",
  "market": "assets/history/night-line/market.webp",
  "city": "assets/night/city.webp"
};
const routes = [
  {
    "name": "Трамвайное депо",
    "story": "Нечисть идёт между вагонами. Дождитесь, пока она выйдет на рельсы, и дёрните рычаг диспетчера, чтобы вызвать поезд.",
    "loot": "У автомата первая попытка бесплатна. За остальные платят здоровьем.",
    "boss": "Пожиратель света",
    "entry": "Открыто с первой вылазки",
    "shots": [
      [
        "depot",
        "Оборона светоча",
        "Четверо охотников сражаются у огня между трамваями"
      ],
      [
        "machine",
        "Цена попытки",
        "Над автоматом показана цена следующей попытки для каждого охотника"
      ],
      [
        "boss",
        "Пожиратель света",
        "Пожиратель света выходит к отряду в депо"
      ]
    ]
  },
  {
    "name": "Городская котельная",
    "story": "Пар перекрывает проходы между топками. Когда Кочегар направит струю на светоч, успейте закрыть клапан.",
    "loot": "В котельной шесть сундуков. Чем больше откроете, тем чаще придут оборотни.",
    "boss": "Кочегар",
    "entry": "После победы в депо за 500 золота",
    "shots": [
      [
        "boiler",
        "Отряд у топок",
        "Охотники у светоча между топками котельной"
      ],
      [
        "solo",
        "Одиночная вылазка",
        "Священник у светоча в начале поиска сундуков"
      ]
    ]
  },
  {
    "name": "Центр города",
    "story": "На рыночной площади волны идут без конца. После каждой пятой решайте, уйти с золотом или остаться ещё на пять волн.",
    "loot": "В перерывах ищите тайники. При эвакуации вы получите по 35 золота за каждую волну.",
    "boss": "Каждую десятую волну. Первым выходит Крысиный король.",
    "entry": "После победы в котельной за 750 золота",
    "shots": [
      [
        "market",
        "Десятая волна",
        "Крысиный король готовит рывок на рыночной площади"
      ],
      [
        "city",
        "Передышка на площади",
        "Охотники у светоча во время передышки в Центре"
      ]
    ]
  }
];
const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)];
const select = btn=>[...btn.parentNode.querySelectorAll('button')].forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
const scenes=$$('[data-scene]');
scenes.forEach((btn,i)=>btn.onclick=()=>{
  select(btn);
  $$('.view').forEach((el,j)=>el.classList.toggle('shown',j===i));
  $('.sceneName').textContent=btn.getAttribute('aria-label');
  $('.counter strong').textContent=String(i+1).padStart(2,'0');
});
let hero = 2;
$$('.actor').forEach((b,i)=>b.onclick=()=>{
  select(b);
  stopVoice(); hero=i; updateLead();
  $('.skill h3').textContent=hunters[i][3];
  $('.skill p').textContent=hunters[i][4];
  $('.voice span').textContent='«'+hunters[i][6]+'»';
  $('.voice').setAttribute('aria-label','Послушать реплику. '+hunters[i][1]+'. '+hunters[i][6]);
});
$$('[data-step]').forEach(b=>b.onclick=()=>$$('.actor')[(hero+Number(b.dataset.step)+hunters.length)%hunters.length].click());
$$('[role="group"]').forEach(group=>group.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();
  const buttons=[...group.querySelectorAll('button')];
  let selected=buttons[(buttons.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length];
  selected.focus(); selected.click();
}));
function showNav(flag){$('#toggle').setAttribute('aria-expanded',String(flag));}
$('#toggle').onclick=()=>showNav($('#toggle').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))showNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#toggle').getAttribute('aria-expanded')==='true'){showNav(false);$('#toggle').focus()}});
$$('[data-download]').forEach(b=>b.onclick=()=>$('#download').showModal());
$$('dialog').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
});
const v=$('video');
$$('[data-trailer]').forEach(b=>b.onclick=()=>{
  stopVoice();
  $('#player').showModal();
  v.src='assets/svetoch-trailer.mp4';
  v.play().catch(()=>{});
});
$('#player').addEventListener('close',()=>{
  v.pause();v.removeAttribute('src');v.load();
});


const lead=document.createElement('div');
lead.className='lead';
$('.portraits').prepend(lead);
function updateLead(){
 const actor=$$('.actor')[hero];
 lead.style.setProperty('--focus',hunters[hero][5]+'%');
 lead.replaceChildren(actor.querySelector('img').cloneNode(),actor.querySelector('.idTag').cloneNode(true));
}
updateLead();


// Один и тот же кадр остаётся выбранным и после выхода из полноэкранного просмотра.
let area=0, frame=0, showingCamp=false;
function setFrame(next) {
  const items=routes[area].shots;
  frame=(next+items.length)%items.length;
  const [file,label,alt]=items[frame];
  const photo=$('.photo img');
  photo.src=shotPaths[file];
  photo.alt=alt;
  photo.dataset.kind=file;
  $('.captionName strong').textContent=label;
  $$('.shotIndex').forEach(el=>el.textContent='0'+(frame+1)+' / 0'+items.length);
  if ($('#screen').open && !showingCamp) setPreview(photo,label);
}
function setPreview(photo,label) {
  $('#screen .bar span').textContent=label+' · 0.3.1';
  $('#screen img').src=photo.src;
  $('#screen img').alt=photo.alt;
}
function showShot(isCamp) {
  showingCamp=isCamp;
  $('#screen .step').hidden=isCamp;
  if (isCamp) setPreview({src:'assets/history/night-line/camp.webp',alt:'Отряд у огня между палаткой, Алтарём обетов и воротами'},'Лагерь охотников');
  else setPreview($('.photo img'),routes[area].shots[frame][1]);
  $('#screen').showModal();
}
$$('[data-loc]').forEach((btn,i)=>btn.onclick=()=>{
  select(btn);
  area=i;
  const {name,story,loot,boss,entry}=routes[i];
  $('#region-title').textContent=name;
  $('.story').textContent=story;
  $('#loot').textContent=loot;
  $('#boss-label').textContent=i===2?'Боссы':'Босс';
  $('#boss').textContent=boss;
  $('#entry').textContent=entry;
  setFrame(0);
});
$('.photo').onclick=()=>showShot(false);
$('#camp').onclick=()=>showShot(true);
$$('[data-shot]').forEach(btn=>btn.onclick=()=>setFrame(frame+Number(btn.dataset.shot)));
$('#screen').addEventListener('keydown',e=>{
  if(showingCamp||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  setFrame(frame+(e.key==='ArrowRight'?1:-1));
});
setFrame(0);

// Смена портрета сама по себе не запускает звук.
const voice=new Audio();
function stopVoice() {
  voice.pause();
  $('.voice').setAttribute('aria-pressed','false');
}
voice.onended=voice.onerror=stopVoice;
$('.voice').onclick=()=>{
  if (!voice.paused) {stopVoice();return;}
  voice.src='assets/night/'+hunters[hero][0]+'.mp3';
  $('.voice').setAttribute('aria-pressed','true');
  voice.play().catch(stopVoice);
};

function swipe(node,onSlide){
  let x=0,y=0;
  node.addEventListener('touchstart',e=>{
    x=e.touches[0].clientX;
    y=e.touches[0].clientY;
  },{passive:true});
  node.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    if(Math.abs(dx)>50 && Math.abs(dx)>2*Math.abs(dy) && e.touches.length===0)onSlide(dx<0?1:-1);
  },{passive:true});
}
swipe($('.hero'),dir=>{
  const active=scenes.findIndex(btn=>btn.getAttribute('aria-pressed')==='true');
  scenes[(active+dir+scenes.length)%scenes.length].click();
});
swipe(lead,dir=>$$('.actor')[(hero+dir+hunters.length)%hunters.length].click());
swipe($('.photo'),dir=>setFrame(frame+dir));
swipe($('#screen img'),dir=>{if(!showingCamp)setFrame(frame+dir)});

const allHeroes=$$('.actor');
allHeroes.forEach((b,i)=>{
  b.setAttribute('aria-label',hunters[i][1]+'. '+hunters[i][2]);
  b.setAttribute('aria-controls','ability');
});
$('.skill').id='ability';
window.addEventListener('pagehide',()=>{stopVoice();v.pause()});

// Сохраняем адреса, на которые ведут журнал и ссылки из предыдущих версий.
const linkedDialogs=[$('#download'),$('#roadmap')];
function followFragment(){
  const target=linkedDialogs.find(d=>'#'+d.id===location.hash);
  for(const d of linkedDialogs){
    if(d.open&&d!==target)d.close();
  }
  if(target&&!target.open){
    stopVoice();
    target.showModal();
  }
  if(location.hash==='#gallery')$('#routes').scrollIntoView();
  if(location.hash==='#top')$('#start').scrollIntoView();
}
for(const d of linkedDialogs){
  d.addEventListener('close',()=>{
    if(location.hash==='#'+d.id)history.replaceState(null,'',location.pathname+location.search);
  });
}
window.addEventListener('hashchange',followFragment);
followFragment();
