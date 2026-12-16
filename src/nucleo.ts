// nucleo.ts — ARA 256 Viagens em Grupo.
//
// Roteiros, custos e decisões compartilhadas: roteiro por dias, votação
// de passeios, custo por tipo, rateio exato por viajante e alertas
// (transporte/hospedagem sem reserva, dia sem passeio, estouro do
// orçamento por pessoa). Só biblioteca padrão; segredos mascarados.

export const VERSAO = "1.0.0";
export const PORTA_PADRAO = 2560;
export const DATA_REFERENCIA = "2026-12-16";
export const TIPOS = ["passeio", "transporte", "hospedagem", "alimentacao", "outro"] as const;
export type TipoItem = (typeof TIPOS)[number];

export interface ItemViagem {
  dia: number;
  titulo: string;
  tipo: TipoItem;
  custo_centavos: number;
  votos: number;
  responsavel: string;
  reservado: boolean;
}

export interface EntradaViagem {
  destino: string;
  inicio?: string;
  viajantes: string[];
  orcamento_centavos_por_pessoa?: number;
  itens: ItemViagem[];
}

export interface DiaRoteiro {
  dia: number;
  custo_centavos: number;
  itens: ItemViagem[];
}

export interface Relatorio {
  agente: string;
  destino: string;
  inicio: string;
  data_referencia: string;
  viajantes: string[];
  dias: number;
  roteiro: DiaRoteiro[];
  custo_total_centavos: number;
  custo_total: string;
  custo_por_pessoa_centavos: number;
  custo_por_pessoa: string;
  rateio: { viajante: string; centavos: number }[];
  orcamento_centavos_por_pessoa: number | null;
  sobra_por_pessoa_centavos: number | null;
  por_tipo: Record<string, { itens: number; custo_centavos: number }>;
  passeios_ranking: ItemViagem[];
  passeio_mais_votado: ItemViagem | null;
  alertas: string[];
}

export function mascarar(texto: string): string {
  return texto
    .replace(/\b(token|senha|secret|chave|api[_-]?key)\s*[:=]\s*\S+/gi, "$1=••••")
    .replace(/\b([\w.+-])[\w.+-]*@([\w-]+\.[\w.-]+)\b/g, "$1•••@$2")
    .replace(/\b[A-Za-z0-9_\-]{24,}\b/g, "••••");
}

export function formatarReais(centavos: number): string {
  const sinal = centavos < 0 ? "-" : "";
  const absoluto = Math.abs(Math.trunc(centavos));
  const reais = String(Math.floor(absoluto / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sinal}R$ ${reais},${String(absoluto % 100).padStart(2, "0")}`;
}

function normalizar(texto: string): string {
  return texto.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase()
    .replace(/\s+/g, " ");
}

function validarItem(bruto: unknown, indice: number): ItemViagem {
  if (typeof bruto !== "object" || bruto === null) {
    throw new Error(`item ${indice}: esperado objeto JSON`);
  }
  const item = bruto as Record<string, unknown>;
  const titulo = String(item.titulo ?? "").trim();
  if (!titulo) throw new Error(`item ${indice}: 'titulo' é obrigatório`);
  const dia = item.dia;
  if (typeof dia !== "number" || !Number.isInteger(dia) || dia < 1) {
    throw new Error(`item ${indice} (${titulo}): 'dia' deve ser inteiro >= 1`);
  }
  const tipo = String(item.tipo ?? "outro").toLowerCase() as TipoItem;
  if (!(TIPOS as readonly string[]).includes(tipo)) {
    throw new Error(`item ${indice} (${titulo}): tipo ${tipo} fora de ${TIPOS.join("|")}`);
  }
  const custo = item.custo_centavos ?? 0;
  if (typeof custo !== "number" || !Number.isInteger(custo) || custo < 0) {
    throw new Error(`item ${indice} (${titulo}): custo_centavos deve ser inteiro >= 0`);
  }
  const votos = item.votos ?? 0;
  if (typeof votos !== "number" || !Number.isInteger(votos) || votos < 0) {
    throw new Error(`item ${indice} (${titulo}): votos deve ser inteiro >= 0`);
  }
  return {
    dia,
    titulo: mascarar(titulo),
    tipo,
    custo_centavos: custo,
    votos,
    responsavel: mascarar(String(item.responsavel ?? "").trim()),
    reservado: item.reservado === true,
  };
}

export function planejar(entrada: EntradaViagem): Relatorio {
  if (!entrada || typeof entrada !== "object") throw new Error("entrada deve ser um objeto JSON");
  const destino = mascarar(String(entrada.destino ?? "").trim());
  if (!destino) throw new Error("'destino' é obrigatório");
  const viajantes = (entrada.viajantes ?? []).map((v) => mascarar(String(v).trim()))
    .filter(Boolean);
  if (viajantes.length === 0) throw new Error("informe ao menos um viajante");
  if (!Array.isArray(entrada.itens) || entrada.itens.length === 0) {
    throw new Error("'itens' deve ser uma lista não vazia");
  }
  const itens = entrada.itens.map((item, i) => validarItem(item, i + 1));
  const orcamento = entrada.orcamento_centavos_por_pessoa;
  if (orcamento !== undefined &&
      (typeof orcamento !== "number" || !Number.isInteger(orcamento) || orcamento <= 0)) {
    throw new Error("orcamento_centavos_por_pessoa deve ser inteiro > 0");
  }

  const dias = Math.max(...itens.map((i) => i.dia));
  const roteiro: DiaRoteiro[] = [];
  for (let dia = 1; dia <= dias; dia++) {
    const doDia = itens.filter((i) => i.dia === dia)
      .sort((a, b) => b.votos - a.votos || a.custo_centavos - b.custo_centavos ||
        normalizar(a.titulo).localeCompare(normalizar(b.titulo)));
    roteiro.push({
      dia,
      custo_centavos: doDia.reduce((soma, i) => soma + i.custo_centavos, 0),
      itens: doDia,
    });
  }

  const custoTotal = itens.reduce((soma, i) => soma + i.custo_centavos, 0);
  const base = Math.floor(custoTotal / viajantes.length);
  const resto = custoTotal - base * viajantes.length;
  const rateio = [...viajantes].sort((a, b) => normalizar(a).localeCompare(normalizar(b)))
    .map((viajante, i) => ({ viajante, centavos: base + (i < resto ? 1 : 0) }));

  const porTipo: Relatorio["por_tipo"] = {};
  for (const tipo of TIPOS) {
    const doTipo = itens.filter((i) => i.tipo === tipo);
    porTipo[tipo] = {
      itens: doTipo.length,
      custo_centavos: doTipo.reduce((soma, i) => soma + i.custo_centavos, 0),
    };
  }

  const passeios = itens.filter((i) => i.tipo === "passeio")
    .sort((a, b) => b.votos - a.votos || a.custo_centavos - b.custo_centavos ||
      normalizar(a.titulo).localeCompare(normalizar(b.titulo)));

  const alertas: string[] = [];
  for (const item of itens) {
    if ((item.tipo === "transporte" || item.tipo === "hospedagem") && !item.reservado) {
      alertas.push(`${item.titulo} (dia ${item.dia}) ainda não está reservado`);
    }
    if (!item.responsavel) alertas.push(`${item.titulo} (dia ${item.dia}) sem responsável`);
  }
  for (const dia of roteiro) {
    if (!dia.itens.some((i) => i.tipo === "passeio")) {
      alertas.push(`dia ${dia.dia} sem nenhum passeio no roteiro`);
    }
  }
  const contagem = new Map<string, number>();
  for (const item of itens) {
    const chave = normalizar(item.titulo);
    contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
  }
  for (const [titulo, vezes] of contagem) {
    if (vezes > 1) alertas.push(`item duplicado no roteiro: ${titulo} (${vezes}×)`);
  }
  const custoPorPessoa = Math.ceil(custoTotal / viajantes.length);
  if (orcamento !== undefined && custoPorPessoa > orcamento) {
    alertas.push(
      `custo por pessoa (${formatarReais(custoPorPessoa)}) acima do orçamento ` +
      `(${formatarReais(orcamento)})`);
  }
  alertas.sort();

  return {
    agente: "ara256",
    destino,
    inicio: String(entrada.inicio ?? ""),
    data_referencia: DATA_REFERENCIA,
    viajantes,
    dias,
    roteiro,
    custo_total_centavos: custoTotal,
    custo_total: formatarReais(custoTotal),
    custo_por_pessoa_centavos: custoPorPessoa,
    custo_por_pessoa: formatarReais(custoPorPessoa),
    rateio,
    orcamento_centavos_por_pessoa: orcamento ?? null,
    sobra_por_pessoa_centavos: orcamento === undefined ? null : orcamento - custoPorPessoa,
    por_tipo: porTipo,
    passeios_ranking: passeios,
    passeio_mais_votado: passeios[0] ?? null,
    alertas,
  };
}
