const $=id=>document.getElementById(id);
const S={data:null,cover:null,orig:[],ia:[],reports:[],feed:[]};
const SELO_SRC='{{SELO}}';
let SELO=null;(()=>{const i=new Image();i.onload=()=>{SELO=i};i.src=SELO_SRC})();
async function ready(){
  await Promise.all(['700 38px "League Spartan"','500 34px Montserrat','400 34px Montserrat','700 24px Montserrat'].map(f=>document.fonts.load(f)));
  await document.fonts.ready;
  if(!SELO)await new Promise(r=>{const t=setInterval(()=>{if(SELO){clearInterval(t);r()}},50)});
}

/* ---------- formatação ---------- */
const digits=s=>String(s||'').replace(/\D/g,'');
const thousands=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function readData(){
  const preco=String($('f_preco').value).split(',')[0];
  return{cod:digits($('f_cod').value),codRaw:digits($('f_cod').value),bairro:$('f_bairro').value.trim(),
    m2:digits($('f_m2').value),dorm:digits($('f_dorm').value),vagas:digits($('f_vagas').value),
    preco:'R$ '+thousands(digits(preco))+',00',frase:$('f_frase').value.trim(),cidade:$('f_cidade').value.trim()};
}
const fotos=()=>({fachada:S.cover,pares:S.orig.map((o,i)=>({orig:o.img,ia:S.ia[i].img}))});
function show(canvas,target){const t=target.getContext('2d');t.clearRect(0,0,target.width,target.height);t.drawImage(canvas,0,0)}

/* ---------- imagens ---------- */
const readImg=f=>new Promise((res,rej)=>{const u=URL.createObjectURL(f);const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=u});
const natural=(a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'});

/* ---------- etapas / validação ---------- */
const order=['s1','s2','s3','s4','s5','s6','s7','s8','s9','s10'];
function setBadge(id,txt){document.querySelector('#'+id+' .badge').textContent=txt}
function unlock(id){$(id).classList.remove('locked')}
function mark(id,txt){$(id).classList.add('done');setBadge(id,txt||'Validado ✓')}
function reset(from){for(let i=order.indexOf(from);i<order.length;i++){const id=order[i];$(id).classList.remove('done');if(i>order.indexOf(from))$(id).classList.add('locked');setBadge(id,'Pendente')}}
function relato(step,txt){S.reports.push({step,txt,t:new Date().toLocaleString('pt-BR')});drawReports()}
function drawReports(){if(!S.reports.length)return;$('reports').hidden=false;$('rlist').innerHTML=S.reports.map(r=>`<li><b>Etapa ${r.step}</b> (${r.t}): ${r.txt.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</li>`).join('')}
$('copyr').onclick=()=>navigator.clipboard.writeText(S.reports.map(r=>`Etapa ${r.step} (${r.t}): ${r.txt}`).join('\n'));
function report(n){
  $('e'+n).onclick=()=>$('r'+n).classList.toggle('open');
  $('s_r'+n).onclick=()=>{const t=$('t'+n).value.trim();if(!t)return;relato(n,t);$('t'+n).value='';$('r'+n).classList.remove('open');setBadge('s'+n,'Erro relatado')};
}
[3,5,7,9].forEach(report);

/* Etapa 1 */
$('b1').onclick=()=>{
  const d=readData();const miss=[];
  if(!d.codRaw)miss.push('código');if(!d.bairro)miss.push('bairro');if(!d.m2)miss.push('m²');if(!d.dorm)miss.push('dormitórios');if(!d.vagas)miss.push('vagas');if(d.preco==='R$ ,00')miss.push('preço');if(!d.frase)miss.push('frase de destaque');if(!d.cidade)miss.push('cidade');
  if(miss.length){$('m1').textContent='Preencha: '+miss.join(', ');return}
  $('m1').textContent='';S.data=d;reset('s2');mark('s1','Confirmado ✓');unlock('s2');
  if(S.cover)afterCover();
};
/* Etapa 2 */
$('u_cover').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;e.target.value='';
  try{S.cover=await readImg(f)}catch(_){$('m2').innerHTML='<span style="color:var(--err)">Não foi possível ler '+f.name+'. Tente JPG ou PNG.</span>';return}
  $('m2').innerHTML='<b>Fachada recebida ✓</b> — '+f.name.replace(/</g,'&lt;');mark('s2','Recebida ✓');afterCover();
};
async function afterCover(){
  reset('s3');mark('s1','Confirmado ✓');mark('s2','Recebida ✓');unlock('s3');
  await ready();show(INSPIRA.capa2Feed(S.data,{fachada:S.cover,pares:[]},SELO),$('cv_cover'));
}
/* Etapa 3 */
$('v3').onclick=()=>{mark('s3');unlock('s4');$('r3').classList.remove('open')};

/* Etapa 4: pares original + IA */
async function receive(files,key){
  const fs=[...files].sort((a,b)=>natural(a.name,b.name));const fail=[],dup=[],arr=[];
  for(const f of fs){const k=f.name+'|'+f.size;
    if(S[key].some(m=>m.key===k)||arr.some(m=>m.key===k)){dup.push(f.name);continue}
    try{arr.push({key:k,name:f.name,img:await readImg(f)})}catch(_){fail.push(f.name)}}
  S[key]=S[key].concat(arr).sort((a,b)=>natural(a.name,b.name));S.lastMsg={fail,dup};
  drawList();reset('s5');$('s4').classList.remove('done');setBadge('s4','Pendente');
}
$('u_orig').onchange=e=>{const f=e.target.files;receive(f,'orig');e.target.value=''};
$('u_ia').onchange=e=>{const f=e.target.files;receive(f,'ia');e.target.value=''};
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function drawList(){
  const no=S.orig.length,ni=S.ia.length,n=Math.max(no,ni),L=S.lastMsg||{fail:[],dup:[]};
  let h='';
  if(n)h+=`<b>${no} ${no===1?'original':'originais'} e ${ni} com IA</b>`+(no===ni?` · ${no} par${no===1?'':'es'} ✓ (feed: 2 capas + ${no} miolo${no===1?'':'s'})`:` · <span style="color:var(--err)">falta${Math.abs(no-ni)>1?'m':''} ${Math.abs(no-ni)} foto${Math.abs(no-ni)>1?'s':''} ${no>ni?'com IA':(Math.abs(no-ni)>1?'originais':'original')} para fechar os pares</span>`);
  if(L.fail.length)h+=`<br><span style="color:var(--err)">⚠ Não foi possível ler: ${esc(L.fail.join(', '))}. Tente JPG ou PNG.</span>`;
  if(L.dup.length)h+=`<br><span style="color:var(--mut)">Já estava na lista e foi ignorada: ${esc(L.dup.join(', '))}</span>`;
  $('m4').innerHTML=h;$('b4').disabled=!(no&&no===ni);
  const side=(m,i,k)=>m?`<img src="${m.img.src}" alt=""><span class="nm">${esc(m.name)}</span><button data-k="${k}" data-a="up" data-i="${i}" aria-label="Subir">↑</button><button data-k="${k}" data-a="dn" data-i="${i}" aria-label="Descer">↓</button><button data-k="${k}" data-a="rm" data-i="${i}" aria-label="Remover">✕</button>`:'<span class="nm falta">falta a foto</span>';
  $('list4').innerHTML=Array.from({length:n},(_,i)=>`<div class="it par"><span class="n">Par ${String(i+1).padStart(2,'0')}</span><div class="lado">${side(S.orig[i],i,'orig')}</div><span class="seta" aria-hidden="true">→</span><div class="lado">${side(S.ia[i],i,'ia')}</div></div>`).join('');
}
$('list4').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,i=+b.dataset.i,a=b.dataset.a,L=S[k];
  if(a==='up'&&i>0)[L[i-1],L[i]]=[L[i],L[i-1]];
  if(a==='dn'&&i<L.length-1)[L[i+1],L[i]]=[L[i],L[i+1]];
  if(a==='rm')L.splice(i,1);
  drawList();reset('s5');$('s4').classList.remove('done');setBadge('s4','Pendente')};
$('b4').onclick=async()=>{mark('s4',S.orig.length+' pares ✓');unlock('s5');await buildPreview()};

/* Etapa 5 */
let page=0;
async function buildPreview(){
  await ready();const f=fotos(),d=S.data;
  S.feed=[{tipo:'capa1',c:INSPIRA.capa1Feed(d,f,SELO)},{tipo:'capa2',c:INSPIRA.capa2Feed(d,f,SELO)}];
  f.pares.forEach((_,i)=>S.feed.push({tipo:'miolo'+(i+1),c:INSPIRA.mioloFeed(d,f,SELO,i)}));
  const pages=Math.ceil(S.feed.length/6);page=0;
  $('tabs5').innerHTML=pages>1?Array.from({length:pages},(_,i)=>`<button class="tab ${i?'':'on'}" data-p="${i}">Página ${i+1} de ${pages}</button>`).join(''):'';
  drawPage();
}
$('tabs5').onclick=e=>{const b=e.target.closest('.tab');if(!b)return;page=+b.dataset.p;[...$('tabs5').children].forEach((t,i)=>t.classList.toggle('on',i===page));drawPage()};
function drawPage(){
  $('grid5').innerHTML='';
  S.feed.slice(page*6,page*6+6).forEach((it,k)=>{const n=page*6+k+1;const d=document.createElement('div');d.className='pc';d.innerHTML=`<small>${fname(n,it.tipo).replace('.png','')}</small>`;const cv=document.createElement('canvas');cv.className='pv';cv.width=1080;cv.height=1350;cv.getContext('2d').drawImage(it.c,0,0);d.appendChild(cv);$('grid5').appendChild(d)});
}
$('v5').onclick=()=>{mark('s5');unlock('s6');unlock('s7');$('r5').classList.remove('open');buildDownload()};

/* Etapa 6 */
const fname=(n,tipo)=>`inspira-feed-${String(n).padStart(2,'0')}-${tipo}-${S.data.codRaw}.png`;
const blobOf=c=>new Promise(r=>c.toBlob(r,'image/png'));
function buildDownload(){
  $('dl6').innerHTML='';
  S.feed.forEach((it,i)=>{const nm=fname(i+1,it.tipo);const a=document.createElement('a');a.download=nm;a.href=it.c.toDataURL('image/png');const im=document.createElement('img');im.src=a.href;im.alt='';a.appendChild(im);a.appendChild(document.createTextNode(nm));$('dl6').appendChild(a)});
  $('m6').textContent=S.feed.length+' cards prontos';setBadge('s6','Pronto');
}
$('zip').onclick=async()=>{
  if(!window.JSZip){$('m6').textContent='Biblioteca ZIP não carregou (sem internet?). Use os downloads individuais abaixo.';return}
  $('m6').textContent='Gerando ZIP...';const z=new JSZip();
  for(let i=0;i<S.feed.length;i++)z.file(fname(i+1,S.feed[i].tipo),await blobOf(S.feed[i].c));
  const b=await z.generateAsync({type:'blob'});if(!await saveFile('Inspira_Feed_'+S.data.codRaw+'.zip',b)){$('m6').textContent='Download cancelado.';return}$('m6').textContent='Download iniciado ✓';mark('s6','Baixado ✓');
};

/* ---------- Fluxo 3: stories ---------- */
let STORIES=[],SPECS=[];
function drawStorySpec(sp){const d=S.data,f=fotos();return sp.tipo==='capa'?INSPIRA.capaStory(d,f,SELO):INSPIRA.mioloStory(d,f,SELO,sp.i)}
$('b7').onclick=async()=>{
  await ready();
  SPECS=[{tipo:'capa'}].concat(S.orig.map((_,i)=>({tipo:'miolo'+(i+1),i})));
  STORIES=SPECS.map(drawStorySpec);
  $('grid7').innerHTML='';
  STORIES.forEach((c,i)=>{const w=document.createElement('div');w.className='pc';w.innerHTML='<small>'+sname(i+1).replace('.png','')+'</small>';const cv=document.createElement('canvas');cv.className='pv';cv.width=1080;cv.height=1920;cv.getContext('2d').drawImage(c,0,0);w.appendChild(cv);$('grid7').appendChild(w)});
  $('m7').innerHTML='<b>'+STORIES.length+' stories gerados ✓</b> (capa + '+(STORIES.length-1)+' miolo'+(STORIES.length>2?'s':'')+')';
  reset('s7');unlock('s7');$('ctl7').hidden=false;
};
$('v7').onclick=()=>{mark('s7');unlock('s8');unlock('s9');$('r7').classList.remove('open');buildDl8()};
const sname=n=>`inspira-story-${String(n).padStart(2,'0')}-${SPECS[n-1].tipo}-${S.data.codRaw}.png`;
function buildDl8(){
  $('dl8').innerHTML='';
  STORIES.forEach((c,i)=>{const nm=sname(i+1);const a=document.createElement('a');a.download=nm;a.href=c.toDataURL('image/png');const im=document.createElement('img');im.src=a.href;im.alt='';a.appendChild(im);a.appendChild(document.createTextNode(nm));$('dl8').appendChild(a)});
  $('m8').textContent=STORIES.length+' stories prontos';setBadge('s8','Pronto');
}
$('zip8').onclick=async()=>{
  if(!window.JSZip){$('m8').textContent='Biblioteca ZIP não carregou (sem internet?). Use os downloads individuais.';return}
  $('m8').textContent='Gerando ZIP...';const z=new JSZip();
  for(let i=0;i<STORIES.length;i++)z.file(sname(i+1),await blobOf(STORIES[i]));
  const b=await z.generateAsync({type:'blob'});if(!await saveFile('Inspira_Stories_'+S.data.codRaw+'.zip',b)){$('m8').textContent='Download cancelado.';return}$('m8').textContent='Download iniciado ✓';mark('s8','Baixado ✓');
};

/* arquivos que o botão ☁ Salvar na nuvem envia */
window.MARCA='Elleva Inspira';
window.ARQUIVOS={
  feed:async()=>{const o=[];for(let i=0;i<S.feed.length;i++)o.push({nome:fname(i+1,S.feed[i].tipo),blob:await blobOf(S.feed[i].c)});return o},
  stories:async()=>{const o=[];for(let i=0;i<STORIES.length;i++)o.push({nome:sname(i+1),blob:await blobOf(STORIES[i])});return o},
  video:async()=>VIDEO_BLOB?[{nome:$('dl10').download,blob:VIDEO_BLOB}]:[]
};
