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
node studio/test.cjs
```

Le rendu complet remplace les exports dans Demonstrations. build.cjs reconstruit la visionneuse autonome, enrichit le catalogue et crée le document d’inventaire. Les planches de contrôle et captures restent dans .checks. Les références du guide historique ne sont pas modifiées.
