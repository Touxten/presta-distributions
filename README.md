# presta.zip — distributions communautaires

Catalogue indépendant de compilations PrestaShop. Non affilié à PrestaShop.

Les archives ZIP et les fichiers XML sont disponibles dans les releases GitHub
liées depuis le catalogue. Les versions amont sont compilées depuis les tags
officiels de PrestaShop. La 9.1.6 est une édition du fork Touxten, basée sur
la 9.1.5 avec les correctifs de la 9.2.1. La 9.1.7 ajoute à cette base les correctifs des PR #43419, #43525 et #43579 (#43419 et #43579 encore ouvertes lors de la compilation). Le fichier `manifests/releases.json` répertorie
leurs tailles, leurs empreintes SHA-256 et les références du code source.

## Vérifier un téléchargement

Télécharger le ZIP et SHA256SUMS depuis la même release, calculer son SHA-256
avec `sha256sum fichier.zip` (Linux), `shasum -a 256 fichier.zip` (macOS), ou
`Get-FileHash fichier.zip -Algorithm SHA256` (PowerShell), puis comparer.
Le XML est destiné à Update Assistant ; ce n'est pas une signature du ZIP.
Les empreintes ne sont pas signées. Une compromission du compte GitHub pourrait
permettre de remplacer à la fois une archive et son empreinte.

Les anciennes versions ne sont pas nécessairement sûres pour la production.
Effectuer une sauvegarde et tester toute mise à jour sur une boutique de test.

## Sources et compilation

Sources amont : https://github.com/PrestaShop/PrestaShop

La page historique indique utiliser l'outil `tools/build/CreateRelease.php` de
PrestaShop. Consulter son README au tag correspondant pour les prérequis :
https://github.com/PrestaShop/PrestaShop/tree/9.2.2/tools/build

Les anciens chemins `/zip/` sont conservés sur le serveur pour les liens existants.

La 9.2.2 est compilée depuis le tag officiel `9.2.2`
(`1e0d8739cc64160a36bb50506e2d352b386b6578`), sans modification des sources,
avec PHP 8.3 et Node.js 24.13.1. La commande n’utilise pas `--distribution`.

```sh
COMPOSER_BIN_COMPAT=proxy php tools/build/CreateRelease.php \
  --version=9.2.2 \
  --destination-dir=/chemin/vers/release
```

Les ZIP et leur XML sont contrôlés avant publication. La compilation ne constitue
pas un test complet d’installation ou de mise à jour sur une boutique.

La 9.1.8 communautaire reprend notre 9.1.7 avec le correctif de protection des outils de debug Symfony. Elle est compilée avec `--distribution=okom3pom`. Le [rapport de tests](rapports/tests-9.1.8.md) précise les vérifications et leurs limites.
