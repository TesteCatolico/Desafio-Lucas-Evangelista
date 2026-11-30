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
| `img/escrituras-estrela.webp` | Ilustração do topo: Escrituras e Estrela de Belém |
| `img/coroa-advento.webp` | Ilustração do rodapé: Coroa do Advento |

O site é só HTML, CSS e JavaScript: não precisa instalar nada. Para testar, abra o `index.html` no navegador.

## Onde ficam os dados

Cada visitante tem as próprias marcações e anotações, salvas no navegador do aparelho dele (localStorage).
Não há login nem servidor. Se a pessoa limpar os dados do navegador ou trocar de aparelho, começa do zero.

## Texto bíblico

Almeida Revista e Corrigida, Lisboa, 1911, em domínio público (transcrição do Projeto Gutenberg nº 62383,
estruturada em https://github.com/mazza/biblia-arc1911, CC0). A grafia de 1911 ("Christo", "n'aquelles")
foi atualizada para a ortografia atual. As palavras da tradução não foram alteradas.

## Identidade visual

Segue o guia visual do desafio: roxo `#593875`, dourado `#D2B36D`, marfim `#F7F3ED`, lilás `#DCD2E5` e texto `#665E57`,
fontes Cormorant Garamond e EB Garamond. As cores ficam no começo do `estilo.css`.
Os dias concluídos aparecem em verde no calendário.

## App no celular

O site funciona como app: no iPhone, Safari → Compartilhar → **Adicionar à Tela de Início**; no Android, o Chrome oferece "Instalar app".
Os arquivos `manifest.webmanifest` (nome e ícone) e `sw.js` (funcionamento sem internet) cuidam disso.
Ao alterar o site, aumente a `VERSAO` no começo do `sw.js` (por exemplo, `advento-v2`), para que os aparelhos baixem a versão nova.

Atenção: no iPhone, o app da tela de início guarda as marcações separadas do Safari.
