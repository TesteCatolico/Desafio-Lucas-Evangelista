# Desafio Lucas no Advento (1 a 24 de dezembro de 2026)

Site para ler um capítulo do Evangelho de Lucas por dia, marcar como lido e guardar anotações.

Feito por Guilherme / Claude · ainda em aperfeiçoamento.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | A página |
| `estilo.css` | Cores e layout |
| `app.js` | Checklist, anotações, leitura em voz alta, diário |
| `dados/lucas.js` | Texto dos 24 capítulos |
| `dados/dias.js` | Resumo e pergunta para meditar de cada dia (fácil de editar) |
| `img/marca-dagua.png` | (opcional) Ilustração de fundo. Basta salvar a imagem com esse nome |

O site é só HTML, CSS e JavaScript: não precisa instalar nada. Para testar, abra o `index.html` no navegador.

## Onde ficam os dados

Cada visitante tem as próprias marcações e anotações, salvas no navegador do aparelho dele (localStorage).
Não há login nem servidor. Se a pessoa limpar os dados do navegador ou trocar de aparelho, começa do zero.

## Texto bíblico

Almeida Revista e Corrigida, Lisboa, 1911, em domínio público (transcrição do Projeto Gutenberg nº 62383,
estruturada em https://github.com/mazza/biblia-arc1911, CC0). A grafia de 1911 ("Christo", "n'aquelles")
foi atualizada para a ortografia atual. As palavras da tradução não foram alteradas.

## Marca d'água

Salve a imagem como `img/marca-dagua.png`. Ela aparece bem clarinha (7% de opacidade) atrás do conteúdo.
Para deixar mais forte ou mais fraca, mude `opacity:.07` em `.marca-dagua` no `estilo.css`.
