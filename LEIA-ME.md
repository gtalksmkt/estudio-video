# Estúdio de vídeo
Editor próprio, só neste Mac. Abrir: `preview_start` com o nome `estudio-video` (http://localhost:8795), ou `python3 serve.py`.

- `midias/`: arquivos importados (cópias). `projetos/`: um JSON por projeto. `exportados/`: vídeos prontos e quadros salvos.
- `app/motor.js`: desenho, cor (WebGL), som, exportação. `app/painel.js`: interface e operações. `app/estilo.css`: visual (escuro por padrão, referência Premiere; cores do brandbook).

## Como o Claude edita
1. No navegador, pela API `window.Estudio`, com o projeto aberto (aparece na hora, assinado "Claude"): `edita(rotulo, P=>{...})`, `poeMidia(src,t,faixa)`, `poe(mk('text',{...}),rotulo)`, `divide(t,ids)`, `tira(ids)`, `cortaPausas(id,{sens,min,folga})`, `tiraTrechos(id,[[a,b]],rotulo)`, `srt(texto)`, `exportar(1080,nome)`.
2. Ou no JSON do projeto, pondo `"_edicao":{"rot":"o que mudou","quem":"Claude"}`; o painel recarrega sozinho em cerca de 2 s.
3. "Veja os pedidos do Estúdio": ler `P.pedidos` (t = segundos, x = pedido, ok), fazer cada um e fechar com `Estudio.responde(id, resposta)`.

Faixas: `leg`, `v3` textos, `v2` camada, `v1` vídeo principal, `a1` som, `a2` música. x e y vão de -0,5 a 0,5 a partir do centro.

## Premiere e After Effects
Botão "Adobe" ou `Estudio.adobe()`: cria `exportados/<projeto> para Adobe/` com `midias/`, um XML (Premiere importa) e um `.jsx` (After Effects executa), `.srt` se houver legendas e o passo a passo. Código em `app/adobe.js`: `planoAdobe()` lê a linha do tempo uma vez; `xmlPremiere()` e `jsxAfter()` só escrevem. O movimento vem de `gesto()` em `motor.js`, a mesma conta do desenho: efeito novo de movimento entra nos dois sozinho.
- Premiere: textos e formas vão como PNG; transições viram trechos numa faixa acima. After Effects: textos e formas editáveis.
- Não atravessam: ver os avisos em `planoAdobe`. O script do After Effects precisa ser ES3 (sem let, seta, JSON).
- Se os programas estiverem instalados neste Mac, aparecem os botões de abrir direto.
- Testado em 30/12/2026 só por simulação. No primeiro teste real, conferir no Premiere: posição (Center dividido pelo tamanho da mídia), ponto de entrada em clipes com velocidade e som estéreo.

## Limites
Exportação em tempo real, com o painel visível. Vídeo precisa abrir no navegador (MP4 H.264). Análise de som até 500 MB por arquivo. Não tem: legenda automática por voz, avatares e vozes de IA, banco de músicas e modelos do CapCut, vídeo reverso, máscara com rastreamento.
Testar mudanças em projeto separado e apagar depois.
