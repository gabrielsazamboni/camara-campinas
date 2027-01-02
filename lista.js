// Lista com busca e ordenação, usada em vereadores.html e bairros.html.
// `ordens`: {chave: [nome, comparação]}, a primeira é a inicial; `linha(x, destaque)`: HTML do item, em que
// destaque(chave) devolve a classe do indicador que ordena a lista.
function lista({itens, ordens, busca, buscavel, linha, vazio}){
  let ordem=Object.keys(ordens)[0], q="";
  $("#controles").innerHTML=`<div class="busca"><input type="search" placeholder="${busca}" aria-label="${busca}">
    <select aria-label="Ordenar por">${Object.entries(ordens).map(([k,[nome]])=>`<option value="${k}">${nome}</option>`).join("")}</select></div>`;
  const desenha=()=>{
    const xs=itens.filter(x=>!q||norm(buscavel(x)).includes(q)).sort(ordens[ordem][1]);
    $("#main").innerHTML=xs.map(x=>linha(x,k=>k===ordem?"hl":"")).join("")||`<p class="empty">${vazio}</p>`;
  };
  const [campo,escolha]=$("#controles").querySelectorAll("input,select");
  campo.oninput=()=>{ q=norm(campo.value); desenha(); };
  escolha.value=ordem;              // o navegador pode restaurar a escolha anterior ao voltar
  escolha.onchange=()=>{ ordem=escolha.value; desenha(); };
  desenha();
}
const carrega=(arquivo,mostra)=>fetch(arquivo,{cache:"no-cache"})
  .then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(mostra)
  .catch(()=>{ $("#main").innerHTML='<p class="empty">Não foi possível carregar os dados. Tente de novo em instantes.</p>'; });
