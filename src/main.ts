// main.ts — CLI do ARA 256 Viagens em Grupo.
//
//   bin/ara256 demo
//   bin/ara256 planejar exemplo/viagem.json
//   bin/ara256 grafico [arquivo]
//   bin/ara256 serve [--porta 2560]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { demoJSON } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { planejar, PORTA_PADRAO, VERSAO, type EntradaViagem } from "./nucleo.ts";
import { servir } from "./servidor.ts";

const AJUDA = `ARA 256 Viagens em Grupo — roteiros, custos e decisões compartilhadas.

Uso: ara256 <comando> [opções]

Comandos:
  demo                      demonstração offline determinística (JSON)
  planejar ARQUIVO.json     planeja a sua viagem (JSON)
  grafico [ARQUIVO]         gera o gráfico SVG (padrão: assets/grafico.svg)
  serve [--porta N]         interface web em 127.0.0.1:${PORTA_PADRAO}
  --version / --help

Tudo local e privado: nenhuma rede externa, segredos mascarados (••••).
`;

function executar(args: string[]): number {
  const comando = args[0] ?? "--help";
  const resto = args.slice(1);
  try {
    if (comando === "--help" || comando === "-h" || comando === "help") {
      process.stdout.write(AJUDA);
    } else if (comando === "--version" || comando === "version") {
      console.log(`ara256 ${VERSAO}`);
    } else if (comando === "demo") {
      console.log(demoJSON());
    } else if (comando === "planejar") {
      if (!resto[0]) throw new Error("informe o arquivo JSON da viagem");
      const entrada = JSON.parse(readFileSync(resto[0], "utf-8")) as EntradaViagem;
      console.log(JSON.stringify(planejar(entrada), null, 2));
    } else if (comando === "grafico") {
      const destino = resto[0] ?? "assets/grafico.svg";
      mkdirSync(dirname(destino), { recursive: true });
      writeFileSync(destino, gerarGrafico());
      console.log(`gráfico em ${destino}`);
    } else if (comando === "serve") {
      const indice = resto.indexOf("--porta");
      const porta = indice >= 0 ? Number(resto[indice + 1]) : PORTA_PADRAO;
      if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
        throw new Error(`porta inválida: ${resto[indice + 1]}`);
      }
      servir(porta);
    } else {
      throw new Error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
    }
  } catch (erro) {
    console.error(`erro: ${erro instanceof Error ? erro.message : String(erro)}`);
    return 1;
  }
  return 0;
}

process.exitCode = executar(process.argv.slice(2));
