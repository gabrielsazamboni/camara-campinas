// Página inicial: lê events.json, filtra, busca e mostra os posts em blocos de PAGE.
const KINDS={
  all:{l:"Tudo"}, seguindo:{l:"Seguindo"},
  materia:{l:"Matérias",i:"📄",k:"Nova matéria"}, tramitacao:{l:"Tramitação",i:"➡️",k:"Tramitação"},
  tramitacao_interna:{i:"·",k:"Tramitação interna"},
  pauta:{l:"Pautas",i:"🗓️",k:"Pauta"}, votacao:{l:"Votações",i:"🗳️",k:"Votação"},
  sessao:{l:"Reuniões",i:"🏛️",k:"Reunião"}, sessao_encerrada:{i:"🏛️",k:"Reunião encerrada"},
  retirada:{l:"Retiradas",i:"↩️",k:"Retirada de pauta"}, norma:{l:"Normas",i:"📜",k:"Norma publicada"},
  ata:{i:"📝",k:"Ata"},
  digest:{l:"Indicações/Req.",i:"🗂️",k:"Resumo do dia"}, respostas:{l:"Respostas",i:"📬",k:"Respostas do Executivo"},
};
// filtros que reúnem mais de um tipo de post
const GRUPOS={all:e=>e.kind!=="tramitacao_interna", seguindo:e=>[...e.tags,...(e.votos||[]).map(v=>v.nome)].some(t=>follow.has(t)),
  sessao:e=>e.kind.startsWith("sessao")||e.kind==="ata", tramitacao:e=>e.kind.startsWith("tramitacao")};
const PAGE=60, MUITOS=8;       // posts por bloco; a partir de quantos nomes a lista fica recolhida
const guarda={ le(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},
               grava(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}} };
let all=[], shown=0, kind="all", q="", generated=null, limite=null, pending=null;
let follow=new Set(guarda.le("follow",[])), semHom=guarda.le("semHom",false);

const doTipo=(e,k)=>GRUPOS[k]?GRUPOS[k](e):e.kind===k;
const buscavel=e=>e._text??=norm([e.title,e.body,e.ementa,...e.tags,...(e.votos||[]).map(v=>v.nome),
  ...(e.itens||[]).map(i=>i.materia+" "+i.ementa)].join(" "));
const matches=e=>!(semHom&&e.homenagem)&&doTipo(e,kind)&&(!q||buscavel(e).includes(q));

// --- HTML de um post ---
const abre=(titulo,html)=>`<details><summary>${titulo}</summary>${html}</details>`;
const liga=(url,html,resto="")=>url?`<a href="${esc(url)}"${resto}>${html}</a>`:html;
const classe=v=>["Sim","Não","Nao","Abstenção"].includes(v)?"v-"+v:"v-other";
function placar(e){                       // barra com Sim, Não e Abstenção; os números estão no texto do post
  const n=v=>e.votos.filter(x=>x.voto===v).length;
  return e.votos?.length?`<div class="medida" aria-hidden="true">${["Sim","Não","Abstenção"].map(v=>`<i class="${classe(v)}" style="flex:${n(v)}"></i>`).join("")}</div>`:"";
}
function votos(e){
  if(!e.votos?.length) return "";
  const cnt={}; e.votos.forEach(v=>cnt[v.voto]=(cnt[v.voto]||0)+1);
  return abre(`Votos nominais (${esc(Object.entries(cnt).map(([k,n])=>`${n} ${k}`).join(" · "))})`, `<div class="votos">${
    e.votos.map(v=>`<span class="${classe(v.voto)}">${liga(v.pagina,esc(v.nome))} — ${esc(v.voto)}</span>`).join("")}</div>`);
}
function itens(e){
  const n=e.itens?.length; if(!n) return "";
  return abre(n>1?`Ver ${n} itens`:"Ver 1 item", `<ul class="itens">${e.itens.map(i=>
    `<li><div class="clamp"><b>${i.secao?esc(i.secao)+" "+esc(i.n??"")+" · ":""}${liga(i.pagina||i.url||"#",esc(i.materia))}</b>${
      i.autores?` <span class="res">(${esc(i.autores)})</span>`:""} ${esc(i.ementa)}${
      (i.bairros||[]).map(b=>` ${liga(b[1],"📍 "+esc(b[0]))}`).join("")}${
      i.resultado?` <span class="res">— ${esc(i.resultado)}</span>`:""}</div></li>`).join("")}</ul>`);
}
const presentes=e=>e.presentes?.length?abre("Presentes",`<div class="votos">${e.presentes.map(n=>`<span>${esc(n)}</span>`).join("")}</div>`):"";
const oradores=e=>e.oradores?.length?abre("Oradores do Expediente",
  `<ol class="itens">${e.oradores.map(o=>`<li>${esc(o.hora)} · ${esc(o.nome)}</li>`).join("")}</ol>`):"";
const tag=(t,sinal)=>`<button type="button" class="tag${follow.has(t)?" on":""}" data-tag="${esc(t)}" aria-pressed="${follow.has(t)}" title="${
  follow.has(t)?"Deixar de seguir":"Seguir"}">${sinal(follow.has(t))}</button>`;
function tags(e){
  if(!e.tags.length) return "";
  const html=`<div class="tags">${e.tags.map(t=>tag(t,on=>`${on?"✓":"+"} ${esc(t)}`)).join("")}</div>`;
  return e.tags.length>MUITOS?abre(`Seguir (${e.tags.length})`,html):html;
}
function post(e){
  const K=KINDS[e.kind]||{i:"•",k:e.kind}, hora=e.ts.slice(11,16);
  // na tramitação, a 1ª linha do texto é a nova situação
  const [status,texto]=e.kind.startsWith("tramitacao")&&e.body?[e.body.split("\n")[0],e.body.split("\n").slice(1).join("\n")]:["",e.body];
  return `<article class="post cor c-${esc(e.kind)}"><div class="ico" aria-hidden="true">${K.i}</div><div>
    <div class="head"><span>${esc(K.k)}</span><span>${hora==="00:00"?"":hora}</span></div>
    <h3 class="title">${liga(e.pagina,esc(e.title))}</h3>
    ${e.ementa?`<div class="em clamp">${esc(e.ementa)}</div>`:""}
    ${status?`<span class="badge b-forte">${esc(status)}</span>`:""}
    ${texto?`<div class="body clamp">${esc(texto)}</div>`:""}
    ${placar(e)}${votos(e)}${itens(e)}${presentes(e)}${oradores(e)}${tags(e)}
    <div class="foot">${e.pagina?liga(e.pagina,"Linha do tempo"):""}${liga(e.url,e.url?"Ver no SAPL ↗":"",' target="_blank" rel="noopener"')}</div>
  </div></article>`;
}

// --- tela ---
const dia=ts=>new Date(ts.slice(0,10)+"T12:00").toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
function render(reset=true){
  const list=all.filter(matches), feed=$("#feed");
  if(reset){ shown=0; feed.innerHTML=""; }
  const slice=list.slice(shown,shown+PAGE);
  let ultimo=shown?list[shown-1].ts.slice(0,10):null, html="";
  for(const e of slice){
    if(e.ts.slice(0,10)!==ultimo){ html+=`<h2 class="day">${dia(e.ts)}</h2>`; ultimo=e.ts.slice(0,10); }
    html+=post(e);
  }
  $("#more")?.remove();
  shown+=slice.length;
  if(!shown) html=`<p class="empty">${kind==="seguindo"&&!follow.size?"Toque num nome ou sigla de um post para segui-lo.":"Nada encontrado."}</p>`;
  if(shown<list.length) html+=`<button class="f" type="button" id="more">Carregar mais (${list.length-shown})</button>`;
  else if(limite) html+=`<p class="empty" id="more">O feed mostra só os ${limite.toLocaleString("pt-BR")} posts mais recentes, desde ${
    br(all.at(-1).ts)}. <a href="sobre.html">Saiba mais</a></p>`;
  feed.insertAdjacentHTML("beforeend",html);
  clampify();
}
function bar(){
  $("#kinds").innerHTML=Object.entries(KINDS).filter(([k,v])=>v.l&&(k==="all"||k==="seguindo"||all.some(e=>doTipo(e,k)))).map(([k,v])=>
    `<button class="f" type="button" data-kind="${k}" aria-pressed="${k===kind}">${v.l}${k==="seguindo"&&follow.size?` (${follow.size})`:""}</button>`).join("");
  $("#semhom").hidden=!all.some(e=>e.homenagem); $("#semhom").setAttribute("aria-pressed",semHom);
  $("#following").innerHTML=kind==="seguindo"?[...follow].map(t=>tag(t,()=>esc(t)+" ✕")).join(""):"";
}
// tela larga: filtros na coluna da esquerda; estreita: no cabeçalho, em volta da busca
const larga=matchMedia("(min-width:1000px)");
function arruma(){
  if(larga.matches) $("#lado").append($("#kinds"),$("#following"));
  else{ $("header .busca").before($("#kinds")); $("header .busca").after($("#following")); }
}
arruma(); larga.addEventListener("change",arruma);
const redesenha=()=>{ bar(); render(); };
const doTopo=()=>{ const y=$(".topo").offsetHeight; if(scrollY>y) scrollTo(0,y); };   // outro filtro: começa do primeiro post

document.addEventListener("click",ev=>{
  const b=ev.target.closest("button"); if(!b) return;
  if(b.dataset.kind){ kind=b.dataset.kind; const x=$("#kinds").scrollLeft; redesenha(); $("#kinds").scrollLeft=x; doTopo(); }
  else if(b.dataset.tag) segue(b.dataset.tag);
  else if(b.id==="more") render(false);
});
function segue(t){
  follow.has(t)?follow.delete(t):follow.add(t);
  guarda.grava("follow",[...follow]);
  if(kind==="seguindo") return redesenha();
  bar();                                      // fora de "Seguindo", só os botões mudam: a lista fica onde está
  document.querySelectorAll(".tag").forEach(b=>{ if(b.dataset.tag===t) b.outerHTML=tag(t,on=>`${on?"✓":"+"} ${esc(t)}`); });
}
$("#semhom").onclick=()=>{ semHom=!semHom; guarda.grava("semHom",semHom); redesenha(); };
// mouse sem roda horizontal: a roda vertical rola a barra de filtros quando ela transborda
$("#kinds").addEventListener("wheel",ev=>{ const b=ev.currentTarget;
  if(b.scrollWidth>b.clientWidth&&Math.abs(ev.deltaY)>Math.abs(ev.deltaX)){ b.scrollLeft+=ev.deltaY; ev.preventDefault(); }
},{passive:false});
let timer; $("#q").addEventListener("input",ev=>{ clearTimeout(timer); timer=setTimeout(()=>{ q=norm(ev.target.value); render(); doTopo(); },150); });

// --- dados ---
function mostra(d){ all=d.events; generated=d.generated_at; limite=d.limite; pending=null; $("#novos").hidden=true; redesenha(); }
async function load(manual=false){
  $("#refresh").classList.add("spin");
  try{
    const d=await (await fetch("events.json",{cache:"no-cache"})).json();
    $("#meta").innerHTML=`Dados públicos do ${liga(d.source,"SAPL",' target="_blank" rel="noopener"')} · atualizado ${
      new Date(d.generated_at).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"})} · <a href="sobre.html#receber">Receber avisos</a>${
      navigator.onLine?"":' · <span class="off">sem conexão</span>'}`;
    if(generated===null||manual) mostra(d);
    else if(d.generated_at!==generated){
      const vistos=new Set(all.map(e=>e.key)), n=d.events.filter(e=>!vistos.has(e.key)).length;
      if(n){ pending=d; $("#novos").textContent=`↑ ${n} ${n>1?"novos posts":"novo post"}`; $("#novos").hidden=false; }
      else{ all=d.events; generated=d.generated_at; }           // nada novo: não mexe na posição de quem lê
    }
  }catch{ if(generated===null) $("#feed").innerHTML='<p class="empty">Não foi possível carregar os dados. Tente de novo em instantes.</p>'; }
  $("#refresh").classList.remove("spin");
}
$("#novos").onclick=()=>{ if(pending) mostra(pending); scrollTo({top:0,behavior:"smooth"}); };
$("#refresh").onclick=()=>load(true);
// verifica novidades a cada 5 min com o app visível, e ao voltar para ele
setInterval(()=>document.visibilityState==="visible"&&load(),5*60e3);
document.addEventListener("visibilitychange",()=>document.visibilityState==="visible"&&load());
addEventListener("online",()=>load()); addEventListener("offline",()=>load());
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
load();
