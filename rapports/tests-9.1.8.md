# PrestaShop 9.1.8 communautaire — 17 décembre 2026

Édition non officielle de Thomas Roux, basée sur notre tag `v9.1.7`.

## Correctif

Reprise du [commit officiel 88392546](https://github.com/PrestaShop/PrestaShop/commit/88392546f0668c1c0100cc300ea1ec0085a617a4), également inclus dans le tag officiel 9.2.2. Le patch s’applique sans conflit et est intégré au cœur, sans override.

Le profiler du back-office exige une authentification employé. Côté API Admin, les outils de debug et la collecte du profiler sont désactivés lorsque les protections sont actives. En mode debug, la désactivation explicite de `PS_ADMIN_API_FORCE_DEBUG_SECURED` permet toujours l’accès aux outils sans authentification, comme prévu par le correctif amont.

Les changements supplémentaires sont les numéros de version et le changelog. Aucune migration de base de données ni mise à jour des dépendances verrouillées n’est ajoutée.

## Tests effectués

PHP 8.3.37, PHPUnit 10.5.63.

| Groupe | Tests | Assertions |
|---|---:|---:|
| Protection des outils de debug de l’API | 24 | 39 |
| Barre de debug du back-office | 3 | 3 |
| Tools, dont les redirections de la 9.1.7 | 408 | 536 |
| Redirections de déconnexion | 43 | 86 |
| Paramètres back des formulaires | 31 | 58 |
| Total | **509** | **722** |

Tous ces tests passent. PHPUnit signale des dépréciations. La syntaxe des fichiers PHP, le style PHP et la syntaxe des configurations YAML modifiées sont contrôlés.

## Compilation et limites

Compilation avec `tools/build/CreateRelease.php --version=9.1.8 --distribution=okom3pom`, PHP 8.3 et Node.js 24.13.1. `COMPOSER_BIN_COMPAT=proxy` évite les lanceurs Windows générés par Composer dans `vendor/bin/`.

`app/metadata.json` contient la distribution `okom3pom`, la version `9.1.8` et la date de compilation. Cette date peut faire varier l’empreinte entre deux compilations.

Les tests d’intégration ajoutés par le correctif sont inclus dans les sources, mais **n’ont pas été exécutés**. Les accès réels au back-office et à l’API, l’installation et la mise à jour complètes de la 9.1.8 sur une boutique restent à tester. Les résultats unitaires ne constituent pas une validation complète en production.

Les archives passent le contrôle d’intégrité ZIP. Les 26 060 fichiers internes correspondent exactement à la liste et aux empreintes du XML. Les métadonnées de distribution et les constantes de version sont vérifiées. Les fichiers téléchargés sont accompagnés de `SHA256SUMS`.
