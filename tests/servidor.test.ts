import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";

let servidor: Server;
let base: string;

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("porta padrão é 2560", () => {
  assert.equal(PORTA_PADRAO, 2560);
});

test("GET /api/health", async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, agente: "ara256", porta: 2560 });
});

test("GET /api/demo e página", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json() as Record<string, unknown>;
  assert.equal(demo.custo_total_centavos, 244000);
  const pagina = await fetch(`${base}/`);
  assert.equal(pagina.status, 200);
  assert.match(await pagina.text(), /ARA 256/);
});

test("POST /api/analisar", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      destino: "Ouro Preto (MG)", viajantes: ["Lia", "Rafa"],
      itens: [{ dia: 1, titulo: "Museu", tipo: "passeio", custo_centavos: 4000,
                votos: 2, responsavel: "Lia", reservado: false }],
    }),
  });
  assert.equal(r.status, 200);
  const rel = await r.json() as Record<string, unknown>;
  assert.equal(rel.custo_por_pessoa_centavos, 2000);
});

test("POST inválido devolve 400", async () => {
  const r = await fetch(`${base}/api/analisar`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  assert.equal(r.status, 400);
});
