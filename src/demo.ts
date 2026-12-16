// demo.ts — demonstração determinística offline, dados fictícios fixos.
import { planejar, type EntradaViagem, type Relatorio } from "./nucleo.ts";

export function entradaDemo(): EntradaViagem {
  return {
    destino: "Serra do Cipó (MG)",
    inicio: "2026-12-26",
    viajantes: ["Lia", "Rafa", "Theo", "Mia"],
    orcamento_centavos_por_pessoa: 90000,
    itens: [
      { dia: 1, titulo: "Van de ida", tipo: "transporte", custo_centavos: 48000, votos: 0, responsavel: "Lia", reservado: true },
      { dia: 1, titulo: "Pousada (2 noites)", tipo: "hospedagem", custo_centavos: 72000, votos: 0, responsavel: "Rafa", reservado: true },
      { dia: 1, titulo: "Cachoeira Grande", tipo: "passeio", custo_centavos: 8000, votos: 4, responsavel: "Mia", reservado: false },
      { dia: 2, titulo: "Trilha do cânion", tipo: "passeio", custo_centavos: 12000, votos: 3, responsavel: "Theo", reservado: false },
      { dia: 2, titulo: "Tirolesa", tipo: "passeio", custo_centavos: 24000, votos: 2, responsavel: "Mia", reservado: false },
      { dia: 2, titulo: "Jantar coletivo", tipo: "alimentacao", custo_centavos: 32000, votos: 0, responsavel: "Rafa", reservado: false },
      { dia: 3, titulo: "Mirante do pôr do sol", tipo: "passeio", custo_centavos: 0, votos: 3, responsavel: "Lia", reservado: false },
      { dia: 3, titulo: "Van de retorno", tipo: "transporte", custo_centavos: 48000, votos: 0, responsavel: "Lia", reservado: false },
    ],
  };
}

export function relatorioDemo(): Relatorio {
  return planejar(entradaDemo());
}

export function demoJSON(): string {
  return JSON.stringify(relatorioDemo(), null, 2);
}
