const LISTA='https://iptv-org.github.io/iptv/countries/br.m3u';
let canais=[],hls,catSel='Todas',estadoSel='Todos';
const $=id=>document.getElementById(id);
const TRAD={General:'Geral',News:'Notícias',Sports:'Esportes',Movies:'Filmes',Music:'Música',Kids:'Infantil',Entertainment:'Entretenimento',Religious:'Religioso',Education:'Educação',Culture:'Cultura',Series:'Séries',Comedy:'Comédia',Documentary:'Documentários',Business:'Negócios',Weather:'Tempo',Travel:'Viagem',Cooking:'Culinária',Shop:'Compras',Outdoor:'Natureza',Classic:'Clássicos',Animation:'Animação',Undefined:'Outros',Family:'Família',Lifestyle:'Estilo de vida',Science:'Ciência',Legislative:'Legislativo'};

const ESTADOS={'Pernambuco':['pernambuco','recife','arcoverde','caruaru','petrolina','olinda'],'São Paulo':['são paulo','sao paulo','campinas','santos'],'Rio de Janeiro':['rio de janeiro','niterói'],'Minas Gerais':['minas gerais','belo horizonte'],'Bahia':['bahia','salvador'],'Ceará':['ceará','fortaleza'],'Paraná':['paraná','curitiba'],'Rio Grande do Sul':['rio grande do sul','porto alegre'],'Santa Catarina':['santa catarina','florianópolis'],'Goiás':['goiás','goiânia'],'Pará':['pará','belém'],'Amazonas':['amazonas','manaus'],'Maranhão':['maranhão','são luís'],'Paraíba':['paraíba','joão pessoa'],'Rio Grande do Norte':['rio grande do norte','natal'],'Alagoas':['alagoas','maceió'],'Sergipe':['sergipe','aracaju'],'Piauí':['piauí','teresina'],'Espírito Santo':['espírito santo','vitória'],'Mato Grosso':['mato grosso','cuiabá'],'Mato Grosso do Sul':['mato grosso do sul','campo grande'],'Distrito Federal':['brasília','distrito federal'],'Rondônia':['rondônia','porto velho'],'Acre':['acre','rio branco'],'Amapá':['amapá','macapá'],'Roraima':['roraima','boa vista'],'Tocantins':['tocantins','palmas']};
function estadoDe(nome){const n=nome.toLowerCase();for(const[e,ks]of Object.entries(ESTADOS))if(ks.some(k=>n.includes(k)))return e;return 'Nacional / Outros'}

async function carregar(){
  $('atual').textContent='Carregando canais...';
  const txt=await (await fetch(LISTA)).text();
  let info=null;
  for(const l of txt.split('\n')){
    if(l.startsWith('#EXTINF')) info=l;
    else if(info&&l.startsWith('https://')){
      const nome=info.split(',').pop().trim();
      const logo=(info.match(/tvg-logo="([^"]*)"/)||[])[1]||'';
      const grupo=((info.match(/group-title="([^"]*)"/)||[])[1]||'Undefined').split(';')[0];
      canais.push({nome,logo,grupo:TRAD[grupo]||grupo,estado:estadoDe(nome),url:l.trim()});info=null;
    } else if(l.startsWith('http')) info=null;
  }
  montarLado();mostrar();
  $('atual').textContent=canais.length+' canais — toque num canal pra assistir';
}

function montarLado(){
  const cats=['Todas',...new Set(canais.map(c=>c.grupo))].sort();
  const ests=['Todos',...new Set(canais.map(c=>c.estado))].sort();
  $('lado').innerHTML='<h3>Categorias</h3>'+cats.map(c=>`<button class="${c===catSel?'on':''}" onclick="catSel='${c}';montarLado();mostrar()">${c}</button>`).join('')
   +'<h3>Região / Estado</h3>'+ests.map(e=>`<button class="${e===estadoSel?'on':''}" onclick="estadoSel='${e}';montarLado();mostrar()">${e}</button>`).join('');
}

function icone(c){
  if(c.logo) return `<img loading="lazy" src="${c.logo}" onerror="this.outerHTML='<div class=semlogo>${c.nome.replace(/[^A-Za-zÀ-ú ]/g,'').split(' ').filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase()}</div>'">`;
  const ini=c.nome.replace(/[^A-Za-zÀ-ú ]/g,'').split(' ').filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase()||'TV';
  return `<div class="semlogo">${ini}</div>`;
}
function mostrar(){
  const q=$('busca').value.toLowerCase();
  const filtrados=canais.filter(c=>c.nome.toLowerCase().includes(q)&&(catSel==='Todas'||c.grupo===catSel)&&(estadoSel==='Todos'||c.estado===estadoSel));
  const grupos={};
  filtrados.forEach(c=>{(grupos[c.grupo]=grupos[c.grupo]||[]).push(c)});
  $('lista').innerHTML=Object.keys(grupos).sort().map(g=>`
    <section><h2>${g} <small>(${grupos[g].length})</small></h2>
    <div class="grade">${grupos[g].map(c=>`<button class="canal" onclick="tocar('${c.url}','${c.nome.replace(/'/g,"\\'")}')">${icone(c)}<span>${c.nome}</span></button>`).join('')}</div></section>`).join('');
}
function tocar(url,nome){
  $('atual').textContent='▶ '+nome;const v=$('player');
  if(hls)hls.destroy();
  if(v.canPlayType('application/vnd.apple.mpegurl')) v.src=url;
  else if(window.Hls&&Hls.isSupported()){hls=new Hls();hls.loadSource(url);hls.attachMedia(v);}
  $('modal').hidden=false;v.play().catch(()=>{});
}
$('busca').addEventListener('input',mostrar);
carregar().catch(()=>$('atual').textContent='Erro ao carregar canais. Confira a internet.');

let canalAtual='';
const _tocar=tocar;tocar=(u,n)=>{canalAtual=n;_tocar(u,n);atualizarFav()};
function favoritos(){return JSON.parse(localStorage.getItem('favs')||'[]')}
function atualizarFav(){$('fav').textContent=(favoritos().includes(canalAtual)?'★':'☆')+' Favorito';$('fav').classList.toggle('on',favoritos().includes(canalAtual))}
$('fav').onclick=()=>{let f=favoritos();f=f.includes(canalAtual)?f.filter(x=>x!==canalAtual):[...f,canalAtual];localStorage.setItem('favs',JSON.stringify(f));atualizarFav()};
$('share').onclick=async()=>{const d={title:canalAtual,text:'Assistindo '+canalAtual+' na ORBITV',url:location.href};try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.url);$('share').textContent='✓ Link copiado';setTimeout(()=>$('share').textContent='↗ Compartilhar',2000)}}catch(e){}};
$('full').onclick=async()=>{const v=$('player');try{if(document.fullscreenElement)await document.exitFullscreen();else if(v.requestFullscreen)await v.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else alert('Tela cheia não disponível neste navegador')}catch(e){try{v.webkitEnterFullscreen&&v.webkitEnterFullscreen()}catch(_){}}};
$('pip').onclick=async()=>{const v=$('player');try{if(document.pictureInPictureElement)await document.exitPictureInPicture();else if(v.requestPictureInPicture)await v.requestPictureInPicture();else if(v.webkitSetPresentationMode)v.webkitSetPresentationMode('picture-in-picture');else alert('Janela flutuante não disponível neste navegador')}catch(e){alert('Não deu pra abrir a janela flutuante. Toca no play do canal primeiro.')}};
$('fechar').onclick=()=>{$('player').pause();$('modal').hidden=true};
$('modal').addEventListener('click',e=>{if(e.target.id==='modal')$('fechar').click()});
