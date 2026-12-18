# Novelinha da Manicure

Série animada em Reels (9:16, 1080 × 1920, 30 fps), com o elenco no estilo visual do Agenda Cheia.

## Episódios

| Ep. | Título | Duração | Saídas |
|---|---|---|---|
| 1 | A Agenda Vazia | 34,0 s | `episodios/ep01/saida/` |

Saídas do Ep. 1:
- `ep01_principal_legendado.mp4`: versão com legendas, para publicar
- `ep01_principal_limpo.mp4`: versão limpa, sem legendas
- `ep01_principal.srt`: legendas para subir separado
- `ep01_abertura-b_*`: teste de abertura com “Amiga, quanto tá pé e mão pra virada?” (o resto é igual)
- `ep01_capa.png`: capa “ELA VISUALIZOU E SUMIU”
- `ep01_previa.html`: prévia executável, abre no navegador com som, troca de abertura, liga e desliga legenda e mostra as zonas da interface dos Reels

Texto da capa e legenda do post ficam em `episodios/ep01/episodio.json` (`capa`, `legenda_post`).

## Como exportar

```bash
cd novelinha
pip install -r engine/requirements.txt
(cd engine && npm install)
# modelos de voz (uma vez):
mkdir -p ~/models && cd ~/models
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd -
./build.sh episodios/ep01
```

O ffmpeg precisa de `libx264` e `rubberband`. O build todo leva uns 2 minutos.

## O que editar

- **Falas, tempos e legendas:** `episodios/epXX/episodio.json`. Cada fala tem `inicio` (segundos) e `partes`; cada parte vira um trecho de voz e uma legenda (até duas linhas, quebra automática). Efeitos sonoros e trilha ficam no mesmo arquivo. A boca de cada personagem é sincronizada pelo próprio áudio gerado.
- **Variantes de abertura:** em `variantes` no mesmo arquivo; cada variante troca só as falas indicadas.
- **Imagem e atuação:** `episodios/epXX/cenas.js` (planos, câmera, olhar, sobrancelhas, mãos, objetos).
- **Elenco:** `engine/elenco.js` (Dani, Sumilda, Dona Cida, Márcia). Para um personagem novo, copie um spec e mude cores, penteado e roupa.
- **Vozes fixas:** `elenco/vozes.json`. Não mude entre episódios para manter a mesma voz por personagem.
- **Pronúncia:** `elenco/pronuncia.json` corrige palavras que a voz sintética fala errado.
- **Cenários e objetos:** `engine/cenarios.js` (salão da Dani com janela, Salão da Cida do outro lado da rua, sala da Sumilda, agenda em detalhe, boleto, celular, esmaltes).
- **Interface:** `engine/ui.js` (selo do episódio, balões de mensagem, legendas, fumaça, PUF). As zonas seguras dos Reels estão em `NM.ZONAS`.

## Elenco

| Personagem | Visual | Voz (`voice_id`) |
|---|---|---|
| Dani | manicure de coque bordô, blusa creme com colete bordô (a protagonista do Agenda Cheia) | `novelinha.dani.v1`: Kokoro `pf_dora`, natural |
| Sumilda | cachos volumosos com faixa, argolas, camiseta amarela | `novelinha.sumilda.v1`: mistura `pf_dora`+`ef_dora`, mais rápida e aguda, filtro de áudio de WhatsApp |
| Dona Cida | chanel grisalho, óculos com cordão, jaleco lilás e pérolas | `novelinha.cida.v1`: mistura `pf_dora`+`if_sara`, mais pausada e grave |
| Márcia | cliente da Cida, rabo de cavalo, blusa vermelha | sem fala no Ep. 1 |

Continuidade: o caderninho da Cida é amarelo com estrela vermelha e espiral; a agenda da Dani é rosa “2026”; o boleto mostra só “ALUGUEL”.
