# PrestaShop 9.1.7 communautaire — tests du 1er décembre 2026

Édition non officielle de Thomas Roux, basée sur le tag `v9.1.6` du fork Touxten/PrestaShop (`db91ce15cf43aa28797b05fd5fe01be558b2a763`).

## Correctif intégré

[PR PrestaShop #43419](https://github.com/PrestaShop/PrestaShop/pull/43419), révision `6ea9daf0cc755743c4211ea8c0d8b1552a97be22`. La PR est encore ouverte lors de cette compilation. Aucun identifiant CVE n'est attribué par ce rapport.

`Tools::extractHost()` remplace les antislashs par des slashs avant l'appel à `parse_url()`. Cela empêche les URL de la forme `https://evil.com\@example.com/` d'être acceptées comme appartenant à `example.com` par le contrôle testé.

Deux autres correctifs sont intégrés au cœur, sans override.

- [PR #43525](https://github.com/PrestaShop/PrestaShop/pull/43525), révision `8094b711b45f47005e5bc29ed7ca209b94c4fd13`, fusionnée dans `9.2.x`. Les destinations de déconnexion sont reconstruites sur l’origine de la boutique après validation du Referer.
- [PR #43579](https://github.com/PrestaShop/PrestaShop/pull/43579), révision `70b4260f1e784160926962c447d79304924c5059`, encore ouverte sur `develop`. Les paramètres `back` non textuels sont normalisés dans les formulaires et refusés avant les redirections.

#43419 s’applique sans conflit. Pour #43579, le contexte de CustomerLoginForm est adapté à la branche 9.1 sans importer le traitement distinct du mot de passe présent dans develop. Pour #43525, seuls les tests de déconnexion sont repris du fichier de tests amont absent de notre branche. Les autres changements sont le numéro de version et le changelog. Aucune migration de base de données n’est ajoutée.

## Vérifications

Environnement PHP 8.3.37 et PHPUnit 10.5.63.

- Avant le correctif, les tests ciblés reproduisent quatre échecs (trois extractions de domaine et un contrôle d'appartenance à la boutique).
- Après le correctif, la classe `ToolsTest` passe avec 408 tests et 536 assertions.
- Les 21 avertissements de dépréciation PHPUnit sont également présents avant le correctif.
- Les 31 tests de normalisation des formulaires reproduisent 15 échecs avant #43579, puis passent après (58 assertions).
- Les 43 tests de déconnexion passent (86 assertions), couvrant notamment les domaines externes, URL malformées, domaines alternatifs et chemins de boutiques.
- Total des trois groupes ciblés : **482 tests, 680 assertions**. Une exécution filtrée dans la suite complète passe aussi (483 tests), mais le total ci-dessus ne compte que les fichiers visés.
- Le contrôle de syntaxe PHP et PHP CS Fixer passent pour tous les fichiers PHP modifiés.

Commande des tests

```sh
php vendor/bin/phpunit -c tests/Unit/phpunit.xml tests/Unit/Classes/ToolsTest.php
php vendor/bin/phpunit -c tests/Unit/phpunit.xml tests/Unit/Classes/controller/FrontControllerTest.php
php vendor/bin/phpunit -c tests/Unit/phpunit.xml --filter 'Customer(Address|Login)?FormTest' tests/Unit/Classes/form
```

## Compilation

L'outil `tools/build/CreateRelease.php` de cette branche est utilisé. Les dépendances sont installées depuis les fichiers de verrouillage. `COMPOSER_BIN_COMPAT=proxy` évite la génération des lanceurs Windows `.bat` de Composer. L'option `--distribution` n'est pas utilisée.

```sh
COMPOSER_BIN_COMPAT=proxy php tools/build/CreateRelease.php \
  --version=9.1.7 \
  --destination-dir=/chemin/vers/release-9.1.7
```

## Vérification des archives

Les archives ZIP externe et interne passent leur contrôle d’intégrité. Les **26 058 fichiers** du ZIP interne correspondent exactement à la liste et aux empreintes MD5 du XML. Les neuf fichiers applicatifs modifiés (classes, contrôleurs et version) correspondent aux sources finales.

La version d’installation et les constantes de version indiquent 9.1.7. Aucun lanceur `.bat` généré dans `vendor/bin/` n’est présent. Le fichier livré par Doctrine `vendor/doctrine/orm/bin/doctrine.bat` reste fourni par sa dépendance. Aucun `app/metadata.json` de distribution n’est généré.

Les empreintes SHA-256 sont fournies dans `SHA256SUMS` avec le ZIP et le XML.

## Limites

L'installation et la mise à jour de la 9.1.7 n'ont pas été testées de bout en bout sur une boutique. Les parcours navigateur de connexion et d'inscription n'ont pas été exécutés pour cette version. Les résultats des tests unitaires ne constituent pas une validation complète en production.

Tester la mise à jour sur une copie de la boutique avant utilisation.
