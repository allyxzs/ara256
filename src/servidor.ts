// servidor.ts — servidor local do ARA 256, só 127.0.0.1.
import { createServer, type Server } from "node:http";
import { demoJSON } from "./demo.ts";
import { planejar, PORTA_PADRAO, type EntradaViagem } from "./nucleo.ts";
import { PAGINA } from "./pagina.ts";

export { PORTA_PADRAO };

function responderJson(res: import("node:http").ServerResponse, status: number, corpo: string) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(corpo);
}

export function criarServidor(): Server {
  return createServer((req, res) => {
    const caminho = (req.url ?? "/").split("?")[0];
    if (req.method === "GET" && caminho === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(PAGINA);
    } else if (req.method === "GET" && caminho === "/api/health") {
      responderJson(res, 200, `{"ok":true,"agente":"ara256","porta":${PORTA_PADRAO}}`);
    } else if (req.method === "GET" && caminho === "/api/demo") {
      responderJson(res, 200, demoJSON());
    } else if (req.method === "POST" && caminho === "/api/analisar") {
      const pedacos: Buffer[] = [];
      req.on("data", (pedaco: Buffer) => pedacos.push(pedaco));
      req.on("end", () => {
        try {
          const entrada = JSON.parse(Buffer.concat(pedacos).toString("utf-8")) as EntradaViagem;
          responderJson(res, 200, JSON.stringify(planejar(entrada), null, 2));
        } catch (erro) {
          responderJson(res, 400, JSON.stringify({
            erro: erro instanceof Error ? erro.message : String(erro),
          }));
        }
      });
    } else {
      responderJson(res, 404, JSON.stringify({ erro: "rota não encontrada" }));
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 256 Viagens em Grupo em http://127.0.0.1:${porta} (Ctrl+C para parar)`);
  });
  return servidor;
}
