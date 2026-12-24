# dsh-ota-review-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,819** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-ota-review-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-ota-review-check` é um plugin offline, local e somente leitura do DeepSeek Harness (DSH) para equipes de operações hoteleiras e atendimento ao cliente. Ele lê um livro de respostas a avaliações online em JSON ou YAML (cabeçalho da unidade mais uma linha por avaliação) e avalia as regras `OT-001` a `OT-007` em `rules/ota-review-check.yaml` para verificar preenchimento de conteúdo/nota, datas e responsáveis de resposta, consistência com prazos declarados no livro, ordem cronológica, vocabulários institucionais de categorias de problemas e unicidade dos IDs de avaliação.

> **Limite legal e de regras de plataforma**: O artigo 39 da Lei de Comércio Eletrônico da China obriga os operadores de plataformas (sistema de reputação e proibição de excluir avaliações), sem obrigar legalmente os estabelecimentos a responder. Este plugin verifica o fechamento operacional do livro conforme as regras de serviço de cada plataforma e políticas internas — sem fixar prazos SLA nem julgar sentimento ou qualidade das respostas — e limita a severidade a `warn` ou `info`.

![dsh-ota-review-check tool card screenshot](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. Execute o exemplo rápido incluído (`samples/quickstart/input/OT-001-unsafe.json`) no chat:

```text
Execute esta verificação com o exemplo incluído e informe quantos problemas foram encontrados e seus níveis de severidade.
```

3. Para reproduzir o resultado esperado offline a partir do diretório do repositório:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Resumo esperado: `issueCount: 1` (`warn: 1`, `error: 0`, `info: 0`), `skippedCount: 1` (saída completa em `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Completude de avaliações e respostas (`OT-001`, `OT-002`, `OT-005`)**: verifica se cada linha tem `content` ou `score`, se linhas marcadas como respondidas trazem `repliedAt` e se linhas com coluna de responsável preenchem `replier`.
- **Cronologia e prazos declarados (`OT-003`, `OT-004`)**: confirma que `repliedAt` não é anterior à data da avaliação/hospedagem (mesmo dia conta como no prazo) e verifica coerência com `replyDeadline` informado no livro; datas inválidas são sinalizadas explicitamente em vez de ignoradas silenciosamente.
- **Vocabulário institucional e unicidade de ID (`OT-006`, `OT-007`)**: valida categorias de problema contra a lista configurada `values` (vazia por padrão, relatada em `skipped`) e detecta valores `reviewNo` duplicados (ignorando espaços).
- **`skipped` e `warnings` transparentes**: colunas ausentes ou listas não configuradas aparecem explicitamente em `skipped`, junto a `warnings` de análise.
- **Offline e somente leitura**: sem acesso à rede, sem chamadas de modelo e sem alterações nos livros originais.

## Como funciona

![dsh-ota-review-check workflow diagram](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

O plugin registra uma única ferramenta, `ota_review_check`. Carrega o livro JSON ou YAML preservando os cabeçalhos originais, avalia `OT-001`–`OT-007` de `rules/ota-review-check.yaml` e retorna `issues` estruturados, entradas `skipped` com motivos e `warnings` de análise.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `ota_review_check` | Executa verificações `OT-001`–`OT-007` de fechamento e cronologia em um livro de avaliações OTA | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves, tabela de 7 regras, parâmetros de regras e formatos de data suportados. O plugin renderiza via cartões padrão do DSH sem painéis customizados ou comandos slash.

## Configuração

As 5 chaves do plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) são configuráveis em `cordis.yml` / patches de perfil. Parâmetros de regra (`conditionValues` de `OT-002` e `values` de `OT-006`) ficam em `rules/ota-review-check.yaml`. Veja [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`). Sem rede, sem chamadas de modelo e sem gravações em disco.
- **Limite operacional**: aponta apenas lacunas internas e conflitos de data no livro; não julga veracidade, má-fé, tom da resposta nem conformidade formal de plataforma.
- **Sem SLA nem categorias embutidas**: `OT-003` usa somente a coluna `replyDeadline` do livro e `OT-006` vem com `values` vazio; ambos entram em `skipped` quando não configurados.
- **Análise de datas**: aceita `YYYY-MM-DD`, `YYYY/M/D` e `YYYY.M.D` (com `HH:mm` opcional) em horário local, sem conversão de fuso.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Execução**: local e offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Configurar categorias de problemas**: copie `rules/ota-review-check.yaml`, preencha `values` em `OT-006` com as categorias da sua organização e carregue via `rulesFile`.
- **Personalizar marcadores de respondido**: ajuste `conditionValues` de `OT-002` (padrão `[是, Y, yes, true, 已回复, √]`) conforme suas exportações.

## FAQ

**P: Se `replyDeadline` estiver em branco, o plugin assume um SLA de 24h ou 48h?**
R: Não. Os prazos variam por plataforma; `OT-003` nunca supõe dias e entra explicitamente em `skipped` quando `replyDeadline` está vazio.

**P: Por que os achados limitam-se a `warn` e `info`, sem nível `error`?**
R: Textos de regras das plataformas não são incluídos e a Lei de Comércio Eletrônico vincula plataformas, não comerciantes; guardas de carga limitam `derived-from-principle` a `warn` e `institutional-configuration` a `info`.

**P: Por que uma data como `2026年3月15日` foi sinalizada?**
R: O analisador aceita `2026-03-15`, `2026/3/15` ou `2026.3.15` (com hora opcional) e sinaliza explicitamente formatos não reconhecidos.

## Ecossistema e interoperabilidade

`dsh-ota-review-check` faz parte da família de plugins PerryLink DeepSeek Harness (99 plugins Apache-2.0) e complementa plugins de revisão de respostas como [dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check). Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
