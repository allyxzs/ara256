import { test } from "node:test";
import assert from "node:assert/strict";
import { entradaDemo, relatorioDemo, demoJSON } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";
import { formatarReais, mascarar, planejar } from "../src/nucleo.ts";
import { PAGINA } from "../src/pagina.ts";

test("demo determinística e números", () => {
  assert.equal(demoJSON(), demoJSON());
  const rel = relatorioDemo();
  assert.equal(rel.dias, 3);
  assert.equal(rel.custo_total_centavos, 244000);
  assert.equal(rel.custo_por_pessoa_centavos, 61000);
  assert.equal(rel.sobra_por_pessoa_centavos, 29000);
});

test("roteiro por dias com custo de cada dia", () => {
  const rel = relatorioDemo();
  assert.deepEqual(rel.roteiro.map((d) => d.custo_centavos), [128000, 68000, 48000]);
  assert.equal(rel.roteiro[0].itens[0].titulo, "Cachoeira Grande");
});

test("rateio soma o total e difere no máximo 1 centavo", () => {
  const entrada = entradaDemo();
  entrada.itens[0].custo_centavos += 1;
  const rel = planejar(entrada);
  const valores = rel.rateio.map((r) => r.centavos);
  assert.equal(valores.reduce((a, b) => a + b, 0), rel.custo_total_centavos);
  assert.ok(Math.max(...valores) - Math.min(...valores) <= 1);
});

test("ranking de passeios e mais votado", () => {
  const rel = relatorioDemo();
  assert.equal(rel.passeio_mais_votado?.titulo, "Cachoeira Grande");
  assert.deepEqual(rel.passeios_ranking.map((p) => p.votos), [4, 3, 3, 2]);
  // empate de votos: menor custo primeiro
  assert.equal(rel.passeios_ranking[1].titulo, "Mirante do pôr do sol");
});

test("custo por tipo", () => {
  const rel = relatorioDemo();
  assert.equal(rel.por_tipo.transporte.custo_centavos, 96000);
  assert.equal(rel.por_tipo.hospedagem.itens, 1);
  assert.equal(rel.por_tipo.passeio.itens, 4);
});

test("alerta de transporte sem reserva", () => {
  const rel = relatorioDemo();
  assert.deepEqual(rel.alertas, ["Van de retorno (dia 3) ainda não está reservado"]);
});

test("alertas: dia sem passeio, sem responsável e estouro", () => {
  const entrada = entradaDemo();
  entrada.orcamento_centavos_por_pessoa = 50000;
  entrada.itens = entrada.itens.filter((i) => i.dia !== 3);
  entrada.itens.push({ dia: 3, titulo: "Van de retorno", tipo: "transporte",
    custo_centavos: 48000, votos: 0, responsavel: "", reservado: true });
  const rel = planejar(entrada);
  assert.ok(rel.alertas.some((a) => a.includes("sem nenhum passeio")));
  assert.ok(rel.alertas.some((a) => a.includes("sem responsável")));
  assert.ok(rel.alertas.some((a) => a.includes("acima do orçamento")));
});

test("formatarReais", () => {
  assert.equal(formatarReais(244000), "R$ 2.440,00");
  assert.equal(formatarReais(5), "R$ 0,05");
  assert.equal(formatarReais(-150), "-R$ 1,50");
});

test("mascarar segredo e e-mail", () => {
  const saida = mascarar("reserva token=abc123secreto para lia@exemplo.com");
  assert.ok(!saida.includes("abc123secreto"));
  assert.ok(!saida.includes("lia@exemplo.com"));
  assert.ok(saida.includes("••••"));
});

test("erros de validação", () => {
  const base = entradaDemo();
  assert.throws(() => planejar({ ...base, destino: "" }));
  assert.throws(() => planejar({ ...base, viajantes: [] }));
  assert.throws(() => planejar({ ...base, itens: [] }));
  assert.throws(() => planejar({ ...base, itens: [
    { dia: 0, titulo: "X", tipo: "passeio", custo_centavos: 0, votos: 0,
      responsavel: "Lia", reservado: false }] }));
  assert.throws(() => planejar({ ...base, itens: [
    { dia: 1, titulo: "X", tipo: "passeio", custo_centavos: -1, votos: 0,
      responsavel: "Lia", reservado: false }] }));
});

test("gráfico determinístico", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.ok(svg.includes("R$ 1.280,00"));
  assert.ok(svg.includes("#fb923c"));
});

test("página tem roteiro, votação e paleta", () => {
  assert.ok(PAGINA.includes("Viagens"));
  assert.ok(PAGINA.includes("Votação de passeios"));
  assert.ok(PAGINA.includes("#fb923c"));
  assert.ok(PAGINA.includes("/api/analisar"));
});
