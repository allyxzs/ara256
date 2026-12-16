// pagina.ts — interface do ARA 256: azul profundo/laranja, linha do
// tempo do roteiro por dias à esquerda, votação de passeios à direita.
export const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 256 · Viagens em Grupo</title>
<style>
:root{--bg:#04122e;--vidro:rgba(12,45,94,.5);--borda:rgba(147,197,253,.28);
--texto:#eff6ff;--muted:#93c5fd;--laranja:#fb923c;--ceu:#38bdf8}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:var(--texto);
background:radial-gradient(880px 480px at 90% -10%,#7c2d12 0,transparent 55%),
radial-gradient(700px 460px at -10% 110%,#0c2d5e 0,transparent 55%),var(--bg);min-height:100vh}
main{max-width:1120px;margin:0 auto;padding:28px 20px 48px}
h1{margin:0;font-size:34px;letter-spacing:-.5px}h1 span{color:var(--laranja)}
.sub{color:var(--muted);margin:6px 0 0}
.numeros{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin:24px 0}
.cartao{background:var(--vidro);border:1px solid var(--borda);border-radius:22px;padding:20px;
backdrop-filter:blur(10px);box-shadow:0 18px 40px rgba(0,0,0,.45)}
.numero b{font-size:34px;display:block;line-height:1.05}.numero small{color:var(--muted)}
.grade{display:grid;grid-template-columns:1.25fr 1fr;gap:16px;align-items:start}
@media(max-width:860px){.grade{grid-template-columns:1fr}}
.dia{position:relative;padding-left:34px;margin-top:18px}
.dia:before{content:"";position:absolute;left:11px;top:26px;bottom:-14px;width:3px;
background:linear-gradient(var(--laranja),rgba(251,146,60,.08));border-radius:3px}
.dia:last-child:before{display:none}
.ponto{position:absolute;left:0;top:0;width:25px;height:25px;border-radius:50%;
background:var(--laranja);color:#431407;font-weight:900;display:grid;place-items:center;font-size:13px}
.dia h3{margin:1px 0 4px}.dia .custo{color:var(--laranja);font-weight:800}
.item{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;margin-top:8px;
background:rgba(4,18,46,.55);border:1px solid var(--borda);border-radius:14px;font-size:14px}
.pilula{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;
background:rgba(56,189,248,.16);color:#7dd3fc;margin-right:5px}
.pilula.reserva{background:rgba(251,146,60,.18);color:#fdba74}
.passeio{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;
margin-top:10px;background:rgba(4,18,46,.55);border:1px solid var(--borda);border-radius:14px}
.passeio.lider{border-color:var(--laranja);background:rgba(124,45,18,.35)}
.voto{background:var(--laranja);color:#431407;border:0;border-radius:999px;padding:7px 14px;
font-weight:800;cursor:pointer;flex:none}
textarea{width:100%;min-height:100px;border-radius:14px;border:1px solid var(--borda);
background:rgba(4,18,46,.65);color:var(--texto);padding:12px;font-family:ui-monospace,monospace}
.acao{background:var(--laranja);color:#431407;border:0;border-radius:999px;padding:10px 20px;
font-weight:800;cursor:pointer;margin-top:10px}
.alerta{background:rgba(253,224,71,.1);border:1px solid rgba(253,224,71,.35);border-radius:14px;
padding:10px 14px;margin-top:10px;font-size:14px}
.aviso{color:var(--muted);font-size:13px;margin-top:18px}
</style></head><body><main>
<h1>ARA 256 · Viagens <span>em Grupo</span></h1>
<p class="sub" id="subtitulo">Roteiros, custos e decisões compartilhadas.</p>
<section class="numeros" id="numeros"></section>
<section class="grade">
 <article class="cartao"><h2 style="margin-top:0">Roteiro por dias</h2><div id="roteiro"></div></article>
 <div>
  <article class="cartao"><h2 style="margin-top:0">Votação de passeios</h2><div id="passeios"></div>
   <div id="alertas"></div></article>
  <article class="cartao" style="margin-top:16px"><h2 style="margin-top:0">Rateio por viajante</h2>
   <div id="rateio"></div></article>
 </div>
</section>
<section class="cartao" style="margin-top:16px"><h2 style="margin-top:0">Planejar outra viagem</h2>
<p class="sub">Cole o JSON da viagem — o planejamento roda só nesta máquina.</p>
<textarea id="entrada" aria-label="JSON da viagem"></textarea>
<button class="acao" id="analisar">Planejar localmente</button>
<p class="aviso" id="recado"></p></section>
<p class="aviso">Local e privado em 127.0.0.1:2560 · sem rede externa · segredos mascarados.</p>
</main><script>
let rel=null;
const reais=c=>(c<0?"-":"")+"R$ "+(Math.abs(c)/100).toFixed(2).replace(".",",");
function render(){
 document.getElementById("subtitulo").textContent=
  rel.destino+" · a partir de "+rel.inicio+" · "+rel.viajantes.join(", ");
 document.getElementById("numeros").innerHTML=
  '<div class="cartao numero"><b>'+rel.dias+' dias</b><small>roteiro do grupo</small></div>'+
  '<div class="cartao numero"><b>'+reais(rel.custo_total_centavos)+'</b><small>custo total</small></div>'+
  '<div class="cartao numero"><b>'+reais(rel.custo_por_pessoa_centavos)+'</b><small>por pessoa</small></div>'+
  '<div class="cartao numero"><b>'+(rel.sobra_por_pessoa_centavos===null?"—":reais(rel.sobra_por_pessoa_centavos))+
  '</b><small>sobra do orçamento/pessoa</small></div>';
 document.getElementById("roteiro").innerHTML=rel.roteiro.map(function(dia){
  return '<div class="dia"><span class="ponto">'+dia.dia+'</span><h3>Dia '+dia.dia+
   ' <span class="custo">'+reais(dia.custo_centavos)+'</span></h3>'+
   dia.itens.map(function(i){
    return '<div class="item"><div><b>'+i.titulo+'</b><br><span class="pilula">'+i.tipo+'</span>'+
     (i.responsavel?'<span class="pilula">'+i.responsavel+'</span>':"")+
     (i.reservado?'<span class="pilula reserva">reservado</span>':"")+
     (i.votos?'<span class="pilula">'+i.votos+' votos</span>':"")+
     '</div><b>'+reais(i.custo_centavos)+'</b></div>';}).join("")+"</div>";}).join("");
 document.getElementById("passeios").innerHTML=rel.passeios_ranking.map(function(p,i){
  return '<div class="passeio '+(i===0?"lider":"")+'"><div><b>'+p.titulo+'</b><br>'+
   '<span class="pilula">dia '+p.dia+'</span><span class="pilula">'+reais(p.custo_centavos)+'</span>'+
   (i===0?'<span class="pilula reserva">mais votado</span>':"")+'</div>'+
   '<button class="voto" data-i="'+i+'">▲ '+p.votos+'</button></div>';}).join("");
 document.querySelectorAll(".voto").forEach(function(b){b.onclick=function(){
   rel.passeios_ranking[+b.dataset.i].votos++;
   rel.passeios_ranking.sort(function(a,b2){return b2.votos-a.votos||a.custo_centavos-b2.custo_centavos;});
   render();};});
 document.getElementById("alertas").innerHTML=rel.alertas.map(function(a){
  return '<div class="alerta">'+a+"</div>";}).join("");
 document.getElementById("rateio").innerHTML=rel.rateio.map(function(r){
  return '<div class="item"><span><b>'+r.viajante+'</b></span><b>'+reais(r.centavos)+"</b></div>";
 }).join("");
}
fetch("/api/demo").then(function(r){return r.json();}).then(function(d){rel=d;render();});
document.getElementById("analisar").onclick=async function(){
 const recado=document.getElementById("recado");
 try{const r=await fetch("/api/analisar",{method:"POST",headers:{"Content-Type":"application/json"},
   body:document.getElementById("entrada").value});
  const d=await r.json();if(!r.ok)throw new Error(d.erro||r.status);
  rel=d;render();recado.textContent="Viagem planejada localmente.";}
 catch(e){recado.textContent="Não deu: "+e.message;}};
</script></body></html>
`;
