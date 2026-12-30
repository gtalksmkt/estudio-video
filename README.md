# Estúdio de vídeo Grupo Talks

Editor de vídeo que roda no próprio computador, no navegador. Os vídeos não são enviados para nenhum lugar.

## Instalar e abrir (Mac)
1. Baixe este projeto em **Code > Download ZIP** e descompacte.
2. Abra o Terminal na pasta do projeto e rode:
   ```bash
   python3 serve.py
   ```
3. Abra http://localhost:8795 no Google Chrome.

Precisa do Python 3. Se o Mac não tiver, ele oferece a instalação ao rodar o comando.

## O que faz
Linha do tempo com várias faixas, cortes, velocidade, textos animados, legendas (SRT ou texto colado), cor, filtros, efeitos, transições, fundo verde, quadros-chave, corte automático de pausas e exportação em MP4.

O botão **Adobe** prepara uma pasta para continuar no Premiere (sequência em XML) e no After Effects (script que monta a composição).

## Pastas
- `midias`, `projetos` e `exportados` ficam só no seu computador e não entram no GitHub.
- `app` tem o código da tela; `serve.py` é o servidor local.

Detalhes técnicos e limites: [LEIA-ME.md](LEIA-ME.md). As logos são marcas do Grupo Talks.
