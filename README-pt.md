# dsh-ota-review-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura

## Visão geral

`dsh-ota-review-check` é um plugin offline e somente leitura para o DeepSeek Harness (DSH) voltado a operações hoteleiras e atendimento ao cliente. Lê planilhas de resposta a avaliações em JSON ou YAML e aplica `rules/ota-review-check.yaml` (`OT-001`–`OT-007`) para verificar conteúdo/nota, data e responsável da resposta, consistência com prazos declarados (`replyDeadline`), ordem cronológica, vocabulário institucional de categorias e unicidade de `reviewNo`.

> **Limite legal e de regras de plataforma**: O artigo 39 da Lei de Comércio Eletrônico da China regula operadores de plataforma e não obriga comerciantes a responder avaliações. Este plugin não embute prazos SLA nem julga sentimento ou qualidade da resposta; a severidade máxima é `warn` ou `info`.

![Cartão de ferramentas dsh-ota-review-check](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. Execute a amostra incluída (`samples/quickstart/input/OT-001-unsafe.json`) no chat ou localmente:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Resumo esperado: `issueCount: 1` (`warn: 1`, `error: 0`, `info: 0`), `skippedCount: 1`.

![Captura de início rápido](docs/assets/quickstart.png)

## Principais recursos

- **Completude de avaliações e respostas (`OT-001`, `OT-002`, `OT-005`)**: Confirma presença de `content` ou `score`, exige `repliedAt` em linhas respondidas e `replier` quando houver coluna de responsável.
- **Cronologia e prazos declarados (`OT-003`, `OT-004`)**: Garante que `repliedAt` não seja anterior à data da avaliação/estadia e valida `replyDeadline`; datas inválidas são sinalizadas explicitamente.
- **Vocabulário de categorias e unicidade de ID (`OT-006`, `OT-007`)**: Valida categorias contra sua lista personalizada (vazia por padrão → `skipped`) e detecta `reviewNo` duplicados.
- **Transparência e zero efeitos colaterais**: Colunas ausentes ou listas não configuradas entram em `skipped`; zero rede e zero escrita em disco.

## Como funciona

![Diagrama de fluxo dsh-ota-review-check](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

Registra a ferramenta única `ota_review_check`, que avalia `OT-001`–`OT-007` sobre o registro JSON/YAML e retorna `issues`, `skipped` e `warnings` estruturados.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
| --- | --- | --- |
| `ota_review_check` | Executar verificações `OT-001`–`OT-007` em um registro de respostas OTA | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos. Os resultados são exibidos via cartões padrão do DSH.

## Configuração

Todas as 5 chaves (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) podem ser ajustadas em `cordis.yml` ou patch de perfil; parâmetros de regra ficam em `rules/ota-review-check.yaml`. Veja [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`).
- **Limite operacional**: Aponta apenas lacunas e conflitos de datas internos; não avalia veracidade, tom ou conformidade formal de plataforma.
- **Sem SLA ou categorias fixas**: `OT-003` usa apenas `replyDeadline` e `OT-006` inicia vazio.
- **Formato de data**: Aceita `YYYY-MM-DD`, `YYYY/M/D` e `YYYY.M.D` (com hora opcional) sem conversão de fuso.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Execução**: Totalmente offline em Windows / macOS / Linux

## Extensões e uso avançado

- **Configurar categorias**: Copie `rules/ota-review-check.yaml`, preencha `values` em `OT-006` e carregue via `rulesFile`.
- **Personalizar status de resposta**: Ajuste `conditionValues` em `OT-002` conforme o padrão da loja.

## Perguntas frequentes

**P: Se `replyDeadline` estiver vazio, o plugin assume 24h ou 48h?**
R: Não. Nunca supõe prazos de plataforma e reporta `OT-003` em `skipped`.

**P: Por que os achados chegam no máximo a `warn` / `info` sem `error`?**
R: Porque não há textos oficiais de regras de plataforma embutidos e o art. 39 da Lei de Comércio Eletrônico aplica-se a plataformas, não a comerciantes.

**P: Por que uma data como `2026年3月15日` gera aviso?**
R: O parser aceita apenas `2026-03-15`, `2026/3/15` e `2026.3.15` para não ignorar datas silenciosamente.

## Ecossistema e interoperabilidade

`dsh-ota-review-check` faz parte da família PerryLink DSH e complementa `dsh-review-reply-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE). Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md).
