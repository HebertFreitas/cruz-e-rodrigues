#!/usr/bin/env bash
# Gera as imagens do site (public/midia) a partir de fontes-imagens/.
# Fotos do escritório e dos advogados: ensaio de Felipe Freitas (originais em
# fontes-imagens/novas/). Para trocar uma foto, substitua o arquivo de mesmo nome
# e rode `npm run imagens`. Requer ImageMagick 7 (comando `magick`).
#   capa.jpg            sala de reunião com o letreiro (028)
#   placa.jpg           placa com o monograma CR (027)
#   sala.jpg            sala de trabalho com os quadros (026), exibida inteira
#   marlon-henrique.jpg / marlon-cruz.jpg   retratos (008 / 007)
set -euo pipefail
cd "$(dirname "$0")/.."
F=fontes-imagens
M=public/midia
mkdir -p "$M"

# corta no formato pedido (centro, ou gravidade informada) e salva em webp;
# o 6º argumento, opcional, recorta antes um detalhe da foto (LxA+X+Y, no original)
corta() { # origem destino largura proporção(L:A) [gravidade] [recorte]
  local src=$1 dst=$2 w=$3 ratio=$4 grav=${5:-center} recorte=${6:-}
  local rw=${ratio%%:*} rh=${ratio##*:}
  local h=$(( w * rh / rw ))
  local pre=()
  [ -n "$recorte" ] && pre=(-crop "$recorte" +repage)
  magick "$src" -auto-orient ${pre[@]+"${pre[@]}"} -resize "${w}x${h}^" -gravity "$grav" -extent "${w}x${h}" \
    -strip -quality 82 "$M/$dst.webp"
}

# capa: larga (desktop) e em pé (celular, com o letreiro no quadro)
corta $F/capa.jpg capa-larga-1920 1920 16:9
corta $F/capa.jpg capa-larga-1280 1280 16:9
corta $F/capa.jpg capa-800 800 4:5 east

# escritório: foto fixa (placa CR) e a estrutura em três fotos
corta $F/placa.jpg placa-800 800 4:5;  corta $F/placa.jpg placa-1400 1400 4:5
# a sala inteira, no formato original (3:2), sem recorte
for w in 1000 1600 2400; do corta $F/sala.jpg sala-$w $w 3:2; done

# áreas de atuação (6:7)
corta $F/atuacao.webp atuacao-800 800 6:7 east; corta $F/atuacao.webp atuacao-1200 1200 6:7 east
# versão larga para o celular (a imagem inteira, 16:9)
corta $F/atuacao.webp atuacao-larga-800 800 16:9; corta $F/atuacao.webp atuacao-larga-1200 1200 16:9

# equipe (4:5, rosto no terço superior)
for n in marlon-henrique marlon-cruz; do
  corta $F/$n.jpg $n-700 700 4:5 north; corta $F/$n.jpg $n-1100 1100 4:5 north
done

# logo: o monograma da logo oficial com fundo transparente (alfa pela luminância)
mascara=$(mktemp -t mascara).png
magick $F/logo.jpg -shave 6x6 -colorspace gray -level 22%,72% "$mascara"
for cor in prata:'#d6d4d5' ouro:'#c9a66b'; do
  nome=${cor%%:*} hex=${cor#*:}
  magick "$mascara" -background "$hex" -alpha shape \
    -bordercolor none -border 1 -trim +repage -resize 640x "PNG32:$M/monograma-$nome.png"
done
rm -f "$mascara"
echo "Imagens geradas em $M"
