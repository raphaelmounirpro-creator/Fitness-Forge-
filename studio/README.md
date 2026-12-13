# Sources de rendu

Les sources sont conservées dans le projet de travail. La visionneuse compilée n’a pas besoin de Node.js, de FFmpeg ni d’un serveur.

Le générateur emploie Node.js, Three.js 0.170.0, esbuild, Playwright avec Chrome et FFmpeg incluant libx264. Les dépendances de développement esbuild et Playwright peuvent être résolues dans un répertoire node_modules fourni avec FORGE_DEPS. Définir FFMPEG sur le chemin du binaire local si nécessaire. Les outils sont lus sur le PC de production. Aucune publication automatique.

Depuis la racine du dossier, après installation des dépendances de développement et en présence du prompt servant de source aux contrôles et gestes, utiliser les commandes suivantes.

```powershell
node studio/tooling.cjs 0 8
node studio/tooling.cjs 8 8
node studio/tooling.cjs 16 7
node studio/verify-poses.cjs
node studio/export.cjs
node studio/build.cjs
node studio/verify-videos.cjs
node studio/chapters.cjs
node studio/sync-android.cjs --write
node studio/test.cjs
```

Le rendu complet remplace les exports dans Demonstrations. build.cjs reconstruit la visionneuse autonome, enrichit le catalogue et crée le document d’inventaire. Les planches de contrôle et captures restent dans .checks. Les références du guide historique ne sont pas modifiées.

## Édition 5 des vidéos

Pour la presse à cuisses, `node studio/export.cjs F1` calcule uniquement les trois étapes et le clip F1. Le modèle de `press-athlete.js` utilise les deux vues de la planche F1 et la vue de face de F5 pour le visage. La surface des jambes suit les rotations du fémur et du tibia. Le rendu vidéo est calculé en 1 620 × 1 275 avant réduction dans le cadre de 1 080 × 1 080. Le même traitement s’applique aux 22 autres clips. Le modèle articulé de `athlete.js` partage le visage, les jambes et les chaussures de F1. La posture détermine la rotation du tronc, des bras, des prises et des pieds. La main est ouverte pour F6 et G1, posée sur la hanche pour le côté libre de F5 et refermée sur les poignées pour les autres mouvements.

`node studio/chapters.cjs` assemble les MP4 validés de `Demonstrations/videos` dans `dist/Fitness-Forge-23-demonstrations.mp4` sans réencodage. Le script contrôle les 23 noms de chapitres et décode la totalité des 4 min 22 s. Cette compilation est réservée à la lecture externe. Android utilise les clips individuels.

Pour comparer deux lots de même durée, lancer ensuite `node studio/compare-videos.cjs chemin/vers/les/anciens/mp4`. Cette étape facultative attend 23 anciens fichiers avec les mêmes identifiants. Le montage reprend les chapitres du nouveau lot. FFmpeg doit inclure drawtext. La variable `FORGE_FONT` permet de choisir une police locale au lieu d’Arial gras de Windows.

Le rendu projette les couleurs des planches F1, F5 et F12 sur les volumes du visage et des vêtements. Les PNG d’origine doivent être disponibles dans `Demonstrations/photos` avant tout rendu. Le corps et les appareils sont animés en 3D. Une passe de profondeur ajoute les ombres de contact sur les appareils compatibles. Le fond est clair et les consignes restent hors du champ du mouvement.

Pour valider un rendu sans toucher au dernier lot, définir `$env:FORGE_RENDER_DIR='.checks/studio5'` avant `node studio/export.cjs` et `node studio/verify-videos.cjs`. Un identifiant passé à l’export permet de tester un seul geste sans remplacer le catalogue. Le contrôle complet attend les 23 clips, 7 860 images et 83 étapes. Le répertoire temporaire contient uniquement les vidéos, les vues par étape et le catalogue intermédiaire.

Après contrôle, copier les sorties dans `Demonstrations`, retirer le réglage temporaire puis exécuter `node studio/build.cjs`. La visionneuse autonome inclut les textures et le moteur WebGL. Sans WebGL, elle affiche les étapes WebP. La commande `node studio/sync-android.cjs` compare le catalogue et les vidéos à ceux d’Android. Avec `--write`, elle les synchronise avant de comparer leurs empreintes.
