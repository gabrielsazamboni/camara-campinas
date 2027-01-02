// Comum a todas as páginas: "ver mais", cabeçalho que some ao rolar, abas, filtro de votos e termos do glossário.
// Nas páginas geradas o conteúdo já está no HTML; feed.js e lista.js montam as outras com estas funções.
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();      // busca sem acentos
const br=d=>d?d.slice(0,10).split("-").reverse().join("/"):"";                    // 2026-12-28 -> 28/12/2026

// Texto longo: mostra algumas linhas e um botão "ver mais" só quando há corte de fato.
function clampify(){
  document.querySelectorAll(".clamp:not([data-c])").forEach(el=>{
    if(!el.offsetParent||el.closest("details:not([open])")) return;   // aba ou <details> fechado: mede ao abrir
    el.dataset.c=1;
    if(el.scrollHeight>el.clientHeight+2)
      el.insertAdjacentHTML("afterend",'<button class="xpand" type="button" aria-expanded="false">ver mais</button>');
  });
}

// Tema claro ou escuro. Este arquivo é lido antes de a página aparecer, então não há clarão na troca.
const escuroNoAparelho=matchMedia("(prefers-color-scheme:dark)");
const temaSalvo=()=>{ try{ return localStorage.getItem("tema"); }catch{ return null; } };
function tema(){
  const t=temaSalvo()||(escuroNoAparelho.matches?"escuro":"claro"), b=$("#tema"), outro=t==="escuro"?"claro":"escuro";
  document.documentElement.dataset.tema=t;
  if(b){ b.hidden=false; b.textContent=t==="escuro"?"☀":"☾"; b.title=`Usar modo ${outro}`; b.setAttribute("aria-label",b.title); b.dataset.outro=outro; }
}
tema(); escuroNoAparelho.addEventListener("change",tema); addEventListener("storage",tema);

document.documentElement.classList.add("js");
document.addEventListener("toggle",clampify,true);
document.addEventListener("click",ev=>{
  const b=ev.target.closest(".xpand"); if(!b) return;
  const aberto=b.previousElementSibling.classList.toggle("open");
  b.textContent=aberto?"ver menos":"ver mais"; b.setAttribute("aria-expanded",aberto);
});

// Filtros por assunto, tipo ou autor: valem para os itens da mesma seção (ou da página) e se somam.
document.addEventListener("click",ev=>{
  const b=ev.target.closest(".filtros button, .filtrado button"); if(!b) return;
  const area=b.closest("section")||$("main"), grupos=[...area.querySelectorAll(".filtros")];
  const itens=grupos.flatMap(g=>[...area.querySelectorAll(`.item[data-${g.dataset.campo}]`)]);
  const ligado=b.getAttribute("aria-pressed")==="true";
  (b.dataset.valor?[b.closest(".filtros")]:grupos).forEach(g=>g.querySelectorAll("[aria-pressed=true]").forEach(x=>x.setAttribute("aria-pressed",false)));
  if(b.dataset.valor) b.setAttribute("aria-pressed",!ligado);
  const ativos=grupos.map(g=>[g.dataset.campo,g.querySelector("[aria-pressed=true]")?.dataset.valor]).filter(x=>x[1]);
  area.querySelectorAll(".item").forEach(i=>i.hidden=!i.closest("details:not(.resto)")&&!ativos.every(([c,v])=>(i.dataset[c]||"").split("|").includes(v)));
  area.querySelectorAll("details.resto").forEach(d=>d.open=ativos.length>0);
  area.querySelector(".filtrado")?.remove();
  if(ativos.length){
    const n=new Set(itens.filter(i=>!i.hidden)).size, p=document.createElement("div");
    p.className="filtrado"; p.setAttribute("role","status");
    p.append(`${n} ${n===1?"item":"itens"}: ${ativos.map(x=>x[1]).join(" · ")}`);
    p.insertAdjacentHTML("beforeend",'<button class="f" type="button">Limpar filtro</button>');
    itens[0].closest(".grade").before(p);
  }
  clampify();
});

// Termo do glossário: o toque mostra a definição ali mesmo; sem JS, o link leva ao glossário.
document.addEventListener("click",ev=>{
  const a=ev.target.closest("a.gl"); if(!a||ev.ctrlKey||ev.metaKey||ev.shiftKey) return;
  ev.preventDefault();
  const onde=a.closest("li,dd,h2,.tiles,.meta"), aberta=$(".gl-def");
  const mesma=aberta?.previousElementSibling===onde||aberta?.parentElement===onde;
  aberta?.remove(); if(mesma&&aberta.dataset.de===a.hash) return;
  const d=document.createElement("div"); d.className="gl-def"; d.setAttribute("role","status"); d.dataset.de=a.hash;
  d.append(a.title+" "); const mais=document.createElement("a"); mais.href=a.href; mais.textContent="Ver no glossário"; d.append(mais);
  onde.matches("h2,.tiles,.meta")?onde.after(d):onde.append(d);
});

document.addEventListener("DOMContentLoaded",()=>{
  tema();
  $("#tema").onclick=ev=>{ try{ localStorage.setItem("tema",ev.currentTarget.dataset.outro); }catch{} tema(); };
  // o cabeçalho some ao rolar para baixo e volta ao rolar para cima ou ao receber o foco do teclado
  const cab=$("header"); let antes=scrollY;
  addEventListener("scroll",()=>{ const y=scrollY;
    if(Math.abs(y-antes)<4) return;
    cab.classList.toggle("hide",y>antes&&y>140&&!cab.contains(document.activeElement)); antes=y; },{passive:true});
  cab.addEventListener("focusin",()=>cab.classList.remove("hide"));
  const atual=$(".site [aria-current]");                  // numa tela estreita, a seção atual pode estar fora da vista
  if(atual) atual.parentElement.scrollLeft=atual.offsetLeft-atual.parentElement.clientWidth/2+atual.offsetWidth/2;

  const abas=[...document.querySelectorAll(".abas a")], secoes=[...document.querySelectorAll("main section")];
  const mostra=id=>{
    if(!secoes.some(s=>s.id===id)) id=secoes[0].id;
    secoes.forEach(s=>s.hidden=s.id!==id);
    abas.forEach(a=>a.setAttribute("aria-current",a.hash==="#"+id));
    clampify();
    return $("#"+id);
  };
  if(secoes.length){
    mostra(location.hash.slice(1));
    addEventListener("hashchange",()=>mostra(location.hash.slice(1)));
    $(".abas").addEventListener("click",ev=>{
      const a=ev.target.closest("a"); if(!a) return;
      ev.preventDefault(); history.replaceState(null,"",a.hash);
      const s=mostra(a.hash.slice(1));
      if(s.getBoundingClientRect().top<0) s.scrollIntoView();        // no meio de uma lista, a nova aba começa do início
    });
    if($("#votos .alerta")){
      $("#votos h2").insertAdjacentHTML("afterend",
        '<button class="f" id="alertas" type="button" aria-pressed="false">Só divergências e ausências c/ presença</button>');
      $("#alertas").onclick=ev=>{
        const b=ev.currentTarget, so=b.getAttribute("aria-pressed")!=="true"; b.setAttribute("aria-pressed",so);
        document.querySelectorAll("#votos .item:not(.alerta)").forEach(i=>i.hidden=so); clampify();
      };
    }
  }
  clampify();
});
