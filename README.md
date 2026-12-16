# ARA 256 · Viagens em Grupo

![Demonstração do ARA 256](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 256">

**Roteiros, custos e decisões compartilhadas — a viagem do grupo sem a planilha do caos.**

O ARA 256 monta o roteiro dia a dia, deixa o grupo votar nos passeios,
soma os custos por tipo (transporte, hospedagem, passeios, alimentação),
divide a conta em centavos exatos entre os viajantes e avisa o que pode
dar errado: van sem reserva, dia sem passeio, item sem responsável,
custo por pessoa acima do orçamento combinado. Tudo roda **na sua
máquina**, em TypeScript só com a biblioteca padrão do Node — zero
dependências, nenhuma rede externa.

## Demonstração (saída real, conferida)

`./bin/ara256 demo` roda offline com dados fictícios fixos
(referência 2026-12-16): 3 dias na Serra do Cipó com Lia, Rafa, Theo e Mia.

```json
{
  "destino": "Serra do Cipó (MG)",
  "dias": 3,
  "custo_total": "R$ 2.440,00",
  "custo_por_pessoa": "R$ 610,00",
  "sobra_por_pessoa_centavos": 29000,
  "passeio_mais_votado": {"titulo": "Cachoeira Grande", "votos": 4},
  "alertas": ["Van de retorno (dia 3) ainda não está reservado"]
}
```

Custo por dia: dia 1 R$ 1.280,00 (van + pousada + cachoeira), dia 2
R$ 680,00 (trilha, tirolesa e jantar), dia 3 R$ 480,00 (mirante e van
de retorno). Rateio de R$ 610,00 por viajante, com sobra de R$ 290,00
por pessoa em relação ao orçamento de R$ 900,00.

![Interface do ARA 256: linha do tempo azul/laranja e votação de passeios](assets/print.png)

![Gráfico de custo por dia](assets/grafico.svg)

## Como rodar

Requer Node 22.18+ (type stripping nativo, zero dependências).

```bash
./bin/ara256 demo                           # demonstração offline (JSON)
./bin/ara256 planejar exemplo/viagem.json   # a sua viagem
./bin/ara256 grafico assets/grafico.svg     # gráfico SVG determinístico
./bin/ara256 serve                          # interface em http://127.0.0.1:2560
make check                                  # testes + gráfico byte a byte
```

Na interface web (azul profundo/laranja), a linha do tempo mostra o
roteiro por dias com responsáveis e reservas, e a votação de passeios
reordena o ranking ao vivo conforme o grupo vota.

## Formato de entrada

```json
{
  "destino": "Serra do Cipó (MG)",
  "inicio": "2026-12-26",
  "viajantes": ["Lia", "Rafa", "Theo", "Mia"],
  "orcamento_centavos_por_pessoa": 90000,
  "itens": [
    {"dia": 1, "titulo": "Cachoeira Grande", "tipo": "passeio",
     "custo_centavos": 8000, "votos": 4, "responsavel": "Mia", "reservado": false}
  ]
}
```

`tipo` ∈ `passeio|transporte|hospedagem|alimentacao|outro`; custos são
do grupo inteiro, em centavos, e o rateio fecha exato (diferença máxima
de 1 centavo entre viajantes).

## API local

| Rota | O que devolve |
|---|---|
| `GET /` | interface web |
| `GET /api/health` | `{"ok":true,"agente":"ara256","porta":2560}` |
| `GET /api/demo` | plano da demonstração |
| `POST /api/analisar` | plano da sua viagem (JSON no corpo) |

## Testes

```bash
node --test tests/*.test.ts
```

17 testes cobrem roteiro/rateio/ranking/alertas, mascaramento de
segredos, validação, gráfico determinístico e o servidor (health,
demo, POST, página, erro 400).

## Privacidade

Servidor só em `127.0.0.1:2560`, sem CDN, sem telemetria, sem rede
externa. Nomes da demonstração são fictícios; segredos que aparecerem
nos textos são mascarados (`••••`).

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE).
