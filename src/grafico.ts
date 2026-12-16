// grafico.ts — SVG determinístico: custo por dia do roteiro.
import { relatorioDemo } from "./demo.ts";
import { formatarReais } from "./nucleo.ts";

export function gerarGrafico(): string {
  const rel = relatorioDemo();
  const maximo = Math.max(...rel.roteiro.map((d) => d.custo_centavos), 1);
  const altura = 130 + 56 * rel.roteiro.length;
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${altura}" viewBox="0 0 760 ${altura}" role="img">`,
    `<rect width="760" height="${altura}" rx="18" fill="#04122e"/>`,
    `<text x="36" y="48" font-family="sans-serif" font-size="24" font-weight="bold" fill="#eff6ff">ARA 256 · custo por dia</text>`,
    `<text x="36" y="76" font-family="sans-serif" font-size="14" fill="#93c5fd">${rel.destino} · total ${rel.custo_total} · ${rel.custo_por_pessoa} por pessoa</text>`,
  ];
  rel.roteiro.forEach((dia, i) => {
    const y = 104 + i * 56;
    const largura = (450 * dia.custo_centavos) / maximo;
    partes.push(
      `<text x="36" y="${y + 16}" font-family="sans-serif" font-size="15" fill="#dbeafe">Dia ${dia.dia}</text>`,
      `<rect x="110" y="${y}" width="450" height="18" rx="9" fill="#0c2d5e"/>`,
      `<rect x="110" y="${y}" width="${largura.toFixed(1)}" height="18" rx="9" fill="#fb923c"/>`,
      `<text x="574" y="${y + 15}" font-family="sans-serif" font-size="15" font-weight="bold" fill="#ffedd5">${formatarReais(dia.custo_centavos)}</text>`,
    );
  });
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
