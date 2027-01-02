# dsh-ota-review-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-ota-review-check` est un plugin DeepSeek Harness (DSH) hors ligne et en lecture seule pour les équipes hôtelières et le service client. Il lit un registre JSON ou YAML des réponses aux avis en ligne et applique `rules/ota-review-check.yaml` (`OT-001`–`OT-007`) pour contrôler la présence du texte/note, la date et l'auteur de réponse, la cohérence avec `replyDeadline`, l'ordre chronologique, le vocabulaire interne des catégories et l'unicité de `reviewNo`.

> **Limite juridique et règles de plateforme** : L'article 39 de la loi chinoise sur le commerce électronique s'applique aux opérateurs de plateformes et n'oblige pas les commerçants à répondre aux avis. Ce plugin n'intègre aucun délai SLA fixe ni analyse de sentiment ; la gravité est plafonnée à `warn` ou `info`.

![Carte d'outils dsh-ota-review-check](docs/assets/dsh-ota-review-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-ota-review-check
```

2. Testez avec l'exemple fourni (`samples/quickstart/input/OT-001-unsafe.json`) ou en local :

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Résumé attendu : `issueCount: 1` (`warn: 1`, `error: 0`, `info: 0`), `skippedCount: 1`.

![Capture démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Complétude des avis et réponses (`OT-001`, `OT-002`, `OT-005`)** : Vérifie `content` ou `score`, la présence de `repliedAt` sur les lignes traitées et `replier` si la colonne existe.
- **Chronologie et délais déclarés (`OT-003`, `OT-004`)** : Vérifie que `repliedAt` n'est pas antérieure à la date d'avis/séjour et contrôle `replyDeadline` ; les dates illisibles sont signalées.
- **Vocabulaire de catégories et unicité d'ID (`OT-006`, `OT-007`)** : Valide les catégories selon votre liste (vide par défaut → `skipped`) et détecte les doublons de `reviewNo`.
- **Transparence et zéro effet de bord** : Les colonnes manquantes apparaissent dans `skipped` ; aucun accès réseau ni écriture disque.

## Fonctionnement

![Diagramme de flux dsh-ota-review-check](docs/assets/dsh-ota-review-check-flow-v5-light.svg)

Enregistre l'outil unique `ota_review_check`, qui évalue `OT-001`–`OT-007` sur le registre JSON/YAML et renvoie `issues`, `skipped` et `warnings` structurés.

## Commandes, outils et interface

| Outil | Rôle | Paramètres principaux |
| --- | --- | --- |
| `ota_review_check` | Exécuter les contrôles `OT-001`–`OT-007` sur un registre d'avis OTA | `file`, `material` |

Voir [docs/configuration.md](docs/configuration.md) pour la référence complète. L'affichage passe par les cartes DSH standard.

## Configuration

Les 5 clés du plugin (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se règlent dans `cordis.yml` / patch de profil ; les paramètres de règles résident dans `rules/ota-review-check.yaml`. Détails dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : Lecture seule des fichiers locaux indiqués (`writes: []`, `network: false`, `external: []`).
- **Périmètre métier** : Signale uniquement les oublis et conflits de dates du registre ; n'évalue ni la véracité ni le ton des réponses.
- **Aucun SLA ni vocabulaire figé** : `OT-003` utilise `replyDeadline` et `OT-006` démarre vide.
- **Format de date** : Analyse `YYYY-MM-DD`, `YYYY/M/D`, `YYYY.M.D` (heure optionnelle) sans conversion de fuseau.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : 100 % hors ligne sous Windows / macOS / Linux

## Extensions et usage avancé

- **Configurer les catégories** : Copiez `rules/ota-review-check.yaml`, renseignez `values` pour `OT-006` et chargez via `rulesFile`.
- **Personnaliser les statuts de réponse** : Adaptez `conditionValues` dans `OT-002`.

## FAQ

**Q : Si `replyDeadline` est vide, un délai de 24 h ou 48 h est-il supposé ?**
R : Non. Aucun délai n'est supposé et `OT-003` est rapporté dans `skipped`.

**Q : Pourquoi les alertes sont-elles plafonnées à `warn` / `info` sans `error` ?**
R : Les textes de plateformes ne sont pas inclus et l'art. 39 de la loi e-commerce s'adresse aux plateformes, d'où le plafond au chargement.

**Q : Pourquoi une date comme `2026年3月15日` est-elle signalée ?**
R : Seuls les formats `2026-03-15`, `2026/3/15` et `2026.3.15` sont pris en charge pour éviter tout oubli silencieux.

## Écosystème et interopérabilité

`dsh-ota-review-check` fait partie de la famille PerryLink DSH et complète `dsh-review-reply-check`. Catalogue complet : [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

Sous licence [Apache-2.0](LICENSE). Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) et [SECURITY.md](SECURITY.md).
