const studies=[
 ['marbles','Marble Run','Mechanisms',10,'Marbles pass rotating paddles inside a transparent sphere and roll down a spiral track.'],
 ['smoke','Violet Plume','Smoke simulation',6,'A blue and violet plume rises from a figure, spreading into thin translucent layers.'],
 ['house','Hillside House','Environment',8,'A camera pullback reveals the tiled roof, lanterns and stone path at different viewing distances.'],
 ['orbit','Walking Saucer','Character motion',8,'Articulated legs carry a reflective saucer through a short walk cycle.'],
 ['arm','Pick and Place','Mechanical animation',13,'A mechanical arm picks up an orange part from a moving conveyor.'],
 ['boat','Waterline','Water & motion',6,'A small boat rides the waves as smoke rises above the deck.'],
 ['light','Window Light','Lighting',3,'Shadows from blinds move across a tabletop, changing the contrast between objects.'],
 ['type','Particle Type','Motion graphics',9,'Scattered spheres gather into luminous letterforms.'],
 ['flight','Flight Path','Animation',5,'A stylized plane banks through the sky, leaving two trails behind its wings.'],
 ['tower','After Hours','Motion graphics',2,'A tower, staircase and illuminated lettering assemble into a miniature city scene.']
].map(([id,title,topic,length,description])=>({id,title,topic,length,description,tool:id==='smoke'?'Houdini':'Cinema 4D'}));
const $=q=>document.querySelector(q),hero=$('#hero'),dialog=$('dialog'),player=$('#player'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const asset=(s,ext='mp4')=>'media/'+s.id+'.'+ext;
let filtered=studies,selected=0,feature=0,playHero=!motion.matches,visible=true;
const features=['orbit','smoke','arm'].map(id=>studies.find(s=>s.id===id));
function setPlay(){
 if(visible&&playHero&&!dialog.open&&!document.hidden)hero.play().catch(()=>{});else hero.pause()
}
function state(){
 $('#toggle use').setAttribute('href',hero.paused?'#play':'#pause');
 $('#toggle').setAttribute('aria-label',(hero.paused?'Play':'Pause')+' featured animation')
}
hero.onplay=hero.onpause=state;
hero.ontimeupdate=()=>$('.line div').style.width=((hero.currentTime/hero.duration||0)*100)+'%';
$('#toggle').onclick=()=>{playHero=hero.paused;setPlay()};
function rotate(n){
 feature=(feature+n+features.length)%features.length;
 const s=features[feature];hero.poster=asset(s,'jpg');hero.src=asset(s);
 $('#featureTitle').textContent=s.title+' · 2021';hero.setAttribute('aria-label',s.title);
 $('#counter').textContent='0'+(feature+1)+' / 03';setPlay()
}
$('#back').onclick=()=>rotate(-1);$('#forward').onclick=()=>rotate(1);
$('#featureTitle').onclick=()=>show(features[feature],studies);
new IntersectionObserver(items=>{visible=items[0].isIntersecting;setPlay()}).observe(hero);
document.addEventListener('visibilitychange',setPlay);
let currentList;
function show(s,list){
 currentList=list;selected=list.indexOf(s);
 if(!dialog.open)dialog.showModal();
 hero.pause();document.querySelectorAll('.photo video').forEach(v=>v.remove());
 $('#clipTitle').textContent=s.title;$('#tool').textContent='2021 / '+s.tool+' / '+s.topic;
 $('#desc').textContent=s.description;$('.steps').style.display=list.length>1?'flex':'none';
 player.poster=asset(s,'jpg');player.src=asset(s);player.play().catch(()=>{});
}
function step(n){show(currentList[(selected+n+currentList.length)%currentList.length],currentList)}
$('.steps button').onclick=()=>step(-1);$('.steps button:last-child').onclick=()=>step(1);
dialog.onkeydown=e=>{if(e.target===player)return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};
dialog.onclick=e=>{
 if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}};
dialog.onclose=()=>{player.pause();player.removeAttribute('src');player.load();setPlay()};
function render(){
 $('#grid').replaceChildren();$('sup').textContent=filtered.length;
 for(const s of filtered){
  const card=document.createElement('button');card.className='card';card.setAttribute('aria-label','Play '+s.title+' in '+s.tool);
  card.innerHTML='<span class="photo"><img loading="lazy" alt="" src="'+asset(s,'jpg')+'"><span class="play"><svg><use href="#play"/></svg></span><span class="duration">0:'+String(s.length).padStart(2,'0')+'</span></span><strong>'+s.title+'</strong><small>2021 · '+s.tool+' &nbsp;/&nbsp; '+s.topic+'</small>';
  card.onclick=()=>show(s,filtered);
  card.onpointerenter=e=>{
   if(motion.matches||e.pointerType!=='mouse'||dialog.open)return;
   const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;
   v.src=asset(s);v.onplaying=()=>v.classList.add('live');card.firstChild.append(v);v.play().catch(()=>{})
  };
  card.onpointerleave=()=>card.querySelector('video')?.remove();
  $('#grid').append(card)
 }
}
for(const b of document.querySelectorAll('#filters button'))b.onclick=()=>{
 for(const a of b.parentNode.children)a.setAttribute('aria-pressed',String(a===b));
 filtered=studies.filter(s=>b.textContent==='All'||b.textContent===s.tool);render()
};
render();
function project(){
 const d=Number($('#distance').value),x=45+90*d,y=144-18*d;
 $('#meters').textContent=d.toFixed(1)+' m';$('#ray').setAttribute('d','M45 144L'+x+' '+y);
 $('#depth').setAttribute('d','M'+x+' '+y+'V144');
 $('#target').setAttribute('cx',x);$('#target').setAttribute('cy',y);
 $('#point').setAttribute('x',x+10);$('#point').setAttribute('y',d<1.8?y+38:y-10)
}
$('#distance').oninput=project;project();

(()=>{
 const stages=['Capture','Compress','Transfer','Detect','Track'];
 const colors=['#67e4d4','#78bcff','#fac780','#c3afff','#95de9a'];
 const pad=i=>String(i).padStart(2,'0');
 $('.legend').innerHTML=stages.map((s,i)=>'<span style="--ink:'+colors[i]+'">'+(i+1)+' '+s+'</span>').join('');
 const table=$('#timing');
 for(let row=-1;row<4;row++){
  const label=document.createElement('span');
  label.textContent=row<0?'Cycle':'F'+(row+1)+' · '+(row===3?'800':'480');table.append(label);
  for(let c=0;c<8;c++){
   const cell=document.createElement(row<0?'button':'span'),i=c-row;
   cell.dataset.col=c;
   if(row<0){cell.textContent=pad(c+1);cell.setAttribute('aria-label','Cycle '+(c+1));cell.onclick=()=>{stop();draw(c)}}
   else if(i>=0&&i<5){cell.style.setProperty('--ink',colors[i]);cell.className='op';cell.innerHTML='<b>'+stages[i]+'</b><i>'+(i+1)+'</i>'}
   table.append(cell)
  }
 }
 let current=3,timer;
 function draw(c){
  current=(c+8)%8;
  $('#tick').textContent=pad(current+1)+' / 08';
  table.querySelectorAll('[data-col]').forEach(el=>el.classList.toggle('active',+el.dataset.col===current));
  const tasks=[];
  for(let r=0;r<4;r++)if(stages[current-r])tasks.push('F'+(r+1)+' · '+stages[current-r]);
  $('#ticktext').textContent=tasks.join('     /     ');
  const sending=current>=2&&current<=5;
  $('#dataFrame').textContent=sending?'F'+(current-1)+' · RGB + depth':'RGB + depth';
  for(const id of ['packet','ack']){
   const node=$('#'+id);node.style.display=sending?'':'none';
   node.setAttribute('cx',185);node.setAttribute('cy',id==='packet'?174:225)
  }
  const t=current/7,x=45+380*t-137*t*t,y=205-115*t*t;
  $('#walker').setAttribute('transform','translate('+x+' '+y+') rotate('+Math.atan2(-230*t,380-274*t)*180/Math.PI+')');
  $('#sight').setAttribute('x1',x);$('#sight').setAttribute('y1',y);
  $('#k1pos').setAttribute('x',x-8);$('#k1pos').setAttribute('y',y+31)
 }
 function stop(){clearInterval(timer);timer=null;$('#animate').textContent='Play'}
 $('#animate').onclick=()=>{if(timer){stop();return}$('#animate').textContent='Pause';draw(current+1);timer=setInterval(()=>draw(current+1),1250)};
 $('#prevTick').onclick=()=>{stop();draw(current-1)};
 $('#nextTick').onclick=()=>{stop();draw(current+1)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 draw(3)
})();
(()=>{
 const examples=[
 ['Wave','挥手','Please wave hello.','请挥手打个招呼。','Hello!','你好！','Wave a hand'],
 ['Shake hands','握手','Can we shake hands?','我们握手吧。','Nice to meet you.','很高兴认识你。','Offer a handshake'],
 ['Bow','鞠躬','Please bow.','请鞠躬。','Thank you.','谢谢你。','Bow'],
 ['Dance','跳舞','Can you dance?','你会跳舞吗？','Let’s dance!','一起跳舞吧！','Dance'],
 ['Walk','走路','Please walk forward.','请向前走路。','Moving forward.','我向前走。','Walk forward']
 ];
 const select=$('#phrase'),models=[...document.querySelectorAll('#models button')];
 let model='K1';
 for(const [i,row] of examples.entries()) for(let lang=0;lang<2;lang++){
  const opt=new Option(row[2+lang],String(2*i+lang));opt.lang=lang?'zh-CN':'en';select.add(opt)
 }
 function update(){
  const n=Number(select.value),cn=n%2,row=examples[Math.floor(n/2)];
  $('#heard').textContent=cn?'Mandarin detected':'English detected';
  $('#match').textContent='“'+row[cn]+'”';
  $('#answer').textContent=row[4+cn];
  $('#action').textContent=row[6];
  $('#endpoint').textContent='03 / '+model+' · Concurrent outputs';
  for(const el of [$('#match'),$('#answer'),select])el.lang=cn?'zh-CN':'en';
 }
 select.onchange=update;
 for(const b of models)b.onclick=()=>{model=b.textContent;models.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));update()};
 select.value='1';update();
})();