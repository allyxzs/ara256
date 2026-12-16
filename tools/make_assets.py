#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (960x540) com PIL.

Cena: azul profundo/laranja, linha do tempo do roteiro de 3 dias à
esquerda e votação de passeios à direita, números reais da demo
(total R$ 2.440, R$ 610 por pessoa). No GIF, a linha do roteiro avança.
"""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
L, A = 960, 540
BG, VIDRO, BORDA = (4, 18, 46), (12, 45, 94), (60, 100, 160)
TEXTO, MUTED, LARANJA = (239, 246, 255), (147, 197, 253), (251, 146, 60)


def fonte(tamanho, negrito=False):
    nome = "DejaVuSans-Bold.ttf" if negrito else "DejaVuSans.ttf"
    for pasta in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/"):
        if os.path.exists(pasta + nome):
            return ImageFont.truetype(pasta + nome, tamanho)
    return ImageFont.load_default()


def cena(fracao):
    img = Image.new("RGB", (L, A), BG)
    dr = ImageDraw.Draw(img)
    dr.ellipse([680, -250, 1180, 250], fill=(124, 45, 18))
    dr.ellipse([-240, 380, 220, 780], fill=(12, 45, 94))
    dr.text((36, 28), "ARA 256 · Viagens em Grupo", font=fonte(30, True), fill=TEXTO)
    dr.text((36, 68), "Serra do Cipó (MG) · 3 dias · Lia, Rafa, Theo, Mia",
            font=fonte(16), fill=MUTED)
    numeros = [("3 dias", "roteiro"), ("R$ 2.440,00", "custo total"),
               ("R$ 610,00", "por pessoa"), ("R$ 290,00", "sobra/pessoa")]
    for i, (valor, rotulo) in enumerate(numeros):
        x = 36 + i * 228
        dr.rounded_rectangle([x, 100, x + 212, 168], 16, fill=VIDRO, outline=BORDA)
        dr.text((x + 16, 112), valor, font=fonte(25, True),
                fill=LARANJA if i == 2 else TEXTO)
        dr.text((x + 16, 144), rotulo, font=fonte(13), fill=MUTED)
    # roteiro (linha do tempo)
    dr.rounded_rectangle([36, 186, 540, 504], 20, fill=VIDRO, outline=BORDA)
    dr.text((60, 202), "Roteiro por dias", font=fonte(19, True), fill=TEXTO)
    dias = [(1, "R$ 1.280,00", "Cachoeira Grande · van · pousada"),
            (2, "R$ 680,00", "Trilha do cânion · tirolesa · jantar"),
            (3, "R$ 480,00", "Mirante do pôr do sol · van de retorno")]
    dr.line([(84, 262), (84, 452)], fill=(60, 60, 90), width=5)
    progresso = 262 + int(190 * fracao)
    dr.line([(84, 262), (84, progresso)], fill=LARANJA, width=5)
    for i, (dia, custo, itens) in enumerate(dias):
        y = 248 + i * 92
        ativo = fracao >= (i + 1) / 3
        dr.ellipse([70, y, 98, y + 28], fill=LARANJA if ativo else (30, 58, 95))
        dr.text((84, y + 5), str(dia), font=fonte(15, True),
                fill=(67, 20, 7) if ativo else MUTED, anchor="ma")
        dr.text((114, y + 1), f"Dia {dia}", font=fonte(18, True), fill=TEXTO)
        dr.text((516, y + 1), custo, font=fonte(17, True), fill=LARANJA, anchor="ra")
        dr.text((114, y + 30), itens, font=fonte(14), fill=MUTED)
    # votação
    dr.rounded_rectangle([556, 186, 924, 504], 20, fill=VIDRO, outline=BORDA)
    dr.text((580, 202), "Votação de passeios", font=fonte(19, True), fill=TEXTO)
    passeios = [("Cachoeira Grande", 4, True), ("Mirante do pôr do sol", 3, False),
                ("Trilha do cânion", 3, False), ("Tirolesa", 2, False)]
    for i, (nome, votos, lider) in enumerate(passeios):
        y = 244 + i * 58
        dr.rounded_rectangle([580, y, 900, y + 46], 13,
                             fill=(124, 45, 18) if lider else (4, 18, 46),
                             outline=LARANJA if lider else BORDA)
        dr.text((596, y + 13), nome, font=fonte(15, True), fill=TEXTO)
        dr.rounded_rectangle([822, y + 9, 888, y + 37], 14, fill=LARANJA)
        dr.text((855, y + 14), f"▲ {votos}", font=fonte(14, True),
                fill=(67, 20, 7), anchor="ma")
    dr.rounded_rectangle([580, 484 - 28, 900, 484], 10, fill=(60, 48, 10),
                         outline=(150, 120, 40))
    dr.text((594, 462), "Alerta: van de retorno sem reserva", font=fonte(13, True),
            fill=(254, 240, 138))
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(1.0).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(f / 11) for f in range(12)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("assets/print.png e assets/demo.gif gerados")


if __name__ == "__main__":
    main()
