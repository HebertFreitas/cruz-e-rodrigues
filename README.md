# Cruz e Rodrigues · versão institucional

Site de página única, em versão mais formal. O layout, as seções e as animações seguem o modelo de referência, com a identidade visual do Cruz e Rodrigues: azul-marinho, monograma prata, acento dourado, Cormorant Garamond e Montserrat.

Stack: Vite, HTML e CSS puros, GSAP com ScrollTrigger e Lenis. Requer Node.js 22.12 ou superior.

```bash
npm install
npm run dev       # http://127.0.0.1:5173
npm run build     # gera dist/
npm run preview
```

## Seções

1. **Capa**: foto em tela cheia, título que sobe linha a linha e atalhos para as áreas principais.
2. **O escritório**: texto com foto fixa (sticky) e paralaxe, seguido da galeria de três fotos.
3. **Números e mapa**: mapa do Brasil com Minas Gerais em destaque e pulso em Belo Horizonte, além dos contadores.
4. **Missão, visão e política de qualidade.**
5. **Diferenciais**: a seção prende na tela e a rolagem move um trilho horizontal com a linha dourada.
6. **Áreas de atuação**: grupos de Direito Criminal e Direito Cível, com dez especialidades numeradas.
7. **Equipe**: um advogado por linha, com foto, área, frase, currículo e WhatsApp.
8. **Atendimento**: atendimento 24 horas, etapas e contato de urgência.
9. **Contato**: dados do escritório e formulário que abre o WhatsApp do advogado da área escolhida.

O cabeçalho fica translúcido ao rolar, passa ao tema claro sobre as seções claras, recolhe ao descer e volta ao subir. O menu abre em tela cheia. Com `prefers-reduced-motion`, as animações são desligadas.

## Imagens e como trocar

As fotos do escritório e dos advogados vêm do ensaio de Felipe Freitas. Os originais ficam em `fontes-imagens/novas/`. O comando `npm run imagens` gera os cortes em `public/midia/` (WebP em dois tamanhos e o monograma com fundo transparente) e requer ImageMagick 7. Para trocar uma foto, substitua o arquivo de mesmo nome em `fontes-imagens/` e rode o comando de novo.

| Arquivo | Onde aparece | Original |
|---|---|---|
| `capa.jpg` | Capa | 028 · sala de reunião |
| `placa.jpg` | Foto fixa de "O escritório" | 027 · placa CR |
| `sala.jpg` | Foto larga abaixo do texto do escritório, inteira (3:2) | 026 · sala de trabalho |
| `marlon-henrique.jpg` | Equipe | 008 |
| `marlon-cruz.jpg` | Equipe | 007 |
| `atuacao.webp` | Áreas de atuação | Imagem gerada (projeto anterior) |
| `logo.jpg` | Monograma (cabeçalho, diferenciais, rodapé) | Logo oficial |

## Antes de publicar

- Informar o número da OAB de cada advogado. Hoje aparece o selo "a confirmar".
- Confirmar os números (+500 processos, +1.200 clientes). São os mesmos do site atual, e o Provimento 205/2021 da OAB só admite dados reais.
- Revisar com os advogados as especialidades listadas em Áreas de atuação.
- Os botões genéricos ("Fale conosco") abrem o WhatsApp da área cível. Para mudar o número, edite `WHATS_ESCRITORIO` em `src/main.js`.
