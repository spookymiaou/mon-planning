# Mon Planning

Planning de la semaine en pixel art pastel : vues Jour, Semaine et Mois, une couleur par catégorie (taf, cours, sport…), créneaux qui reviennent chaque semaine et résumé des heures. Version jour violet clair et version nuit violet foncé, qui suivent le réglage du téléphone.

## Fichiers

```
mon-planning/
├── index.html        la page
├── style.css         les couleurs, la police, la mise en page
├── script.js         le fonctionnement (créneaux, vues, sauvegarde)
├── manifest.json     pour l'installer comme une appli
├── sw.js             pour qu'elle marche hors ligne
├── apple-touch-icon.png   icône iPhone
├── icon-192.png      icône Android
├── icon-512.png      icône grande taille
└── README.md
```

## Mettre en ligne avec GitHub Pages

1. Crée un dépôt et dépose tout le contenu du dossier à la racine.
2. Settings → Pages → branche `main`, dossier `/ (root)` → Save.
3. Le site est en ligne à `https://ton-pseudo.github.io/nom-du-depot/`.

## L'installer sur le téléphone

- iPhone : Safari → Partager → « Sur l'écran d'accueil ».
- Android : Chrome → menu ⋮ → « Ajouter à l'écran d'accueil » ou « Installer l'application ».

## Mettre à jour

Remplace les fichiers modifiés sur GitHub, puis change le numéro dans `sw.js` (`mon-planning-v1` → `mon-planning-v2`). Les créneaux déjà enregistrés ne sont pas effacés.

## Sauvegarde et changement de téléphone

Les créneaux sont enregistrés dans le navigateur du téléphone. Installe l'appli sur l'écran d'accueil pour qu'ils ne soient pas effacés.

Pour les retrouver sur un autre téléphone, onglet Couleurs → Sauvegarde :
- « Sauvegarder dans un fichier » ou « Copier mon code de sauvegarde » sur l'ancien téléphone (garde le fichier dans iCloud Drive ou le code dans tes notes) ;
- « Restaurer depuis un fichier » ou « Restaurer avec un code » sur le nouveau.

## Statistiques de visites

Le site est relié au compte GoatCounter `spookymiaou`. Les visites s'affichent sur https://spookymiaou.goatcounter.com, sous la page `/mon-planning/` (le nom de ton dépôt), à côté de celles d'AquaCool.
