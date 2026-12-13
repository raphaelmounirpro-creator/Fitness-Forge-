# Fitness Forge · Android et démonstrations

## Application Android 2.0.0-alpha02

[Écran de séance](dist/captures/Seance-alpha02.png) · [Périmètre et limites](docs/parite-v2.md) · [Compilation et tests Android](docs/tests-pilote.md) · [Cahier des charges](Prompt_Fitness_Forge_v2.md)

Le pilote Android propose trois séances par semaine, 23 démonstrations hors ligne et un journal local, sans compte.

<img src="dist/captures/Seance-alpha02.png" width="300" alt="Séance B sur Android, squat à levier avec consignes, saisie de la série et minuteur de repos">

Le dépôt contient les sources et les médias nécessaires à la compilation. Les APK de débogage et les clés de signature restent locaux. Le [modèle de compilation GitHub Actions](docs/ci/android.yml) est fourni à titre de référence et reste inactif.

Les [captures de l’émulateur](dist/captures) montrent des données fictives. Les valeurs de charge et le nombre de séries visibles servent à vérifier le fonctionnement.

La version de test fonctionne à côté de Mon Coach Sport sur Android 8 ou plus récent. Elle ne transfère pas les anciennes séances. Garde l’application d’origine et son historique. Les saisies du pilote restent sur l’appareil et sont perdues en cas de désinstallation.

Choisis une séance A, B ou C, démarre-la puis ouvre « Voir la démonstration » ou « Liste ». Les séries validées et les saisies en cours sont enregistrées localement. Le bouton de retour en séance la met en pause. Le bilan permet de terminer explicitement une séance, même partielle.

Touche un nombre pour le saisir au clavier ou utilise − et +. Les valeurs grisées sont des exemples. Pour confirmer une série, indique la charge utilisée et les répétitions réalisées, ou la durée pour un exercice chronométré. Le RIR correspond aux répétitions que tu aurais encore pu faire. Tu peux laisser ce champ vide. Ouvre « Machine, réglages et notes » pour retrouver tes réglages. Le chrono de repos et la validation restent accessibles en bas de l’écran.

Pour compiler le dépôt, configure JDK 17 et le SDK Android 36. Exécute `.\gradlew.bat :core:domain:test :app:assembleDebug :app:assembleDebugAndroidTest :app:lintDebug` sous Windows ou utilise `./gradlew` avec les mêmes tâches sous Linux. L’APK se trouve dans `app/build/outputs/apk/debug/`. Le lanceur facultatif `forge.bat` sert uniquement au poste de développement équipé du cache hors ligne de Sport.

## Les 23 exercices en photos et en 3D

L’édition 3 reprend le style de la presse à cuisses fournie en référence. Tu peux [voir les 23 planches d’un coup d’œil](Fitness_Forge_23_exercices.jpg) ou [ouvrir la galerie cliquable](<Demonstrations/Les 23 exercices.html>) après avoir extrait le dossier complet.

Ouvre [la visionneuse hors ligne](<Demonstrations/Fitness Forge - Gestes 3D.html>) dans un navigateur avec JavaScript activé. Ce fichier HTML fonctionne seul. Choisis « Comparer » pour voir les deux positions, « Départ » puis le nom du geste pour les isoler, ou « Animation 3D » pour suivre le mouvement et le retour. [Voir un exemple sur la presse à cuisses](Fitness_Forge_Photos.png).

Les [23 planches PNG](Demonstrations/photos) contiennent chacune deux positions. La première se lit à gauche ou en haut. Les [23 vidéos MP4](Demonstrations/videos) reprennent les animations 3D muettes et les consignes intégrées de l’édition 2. La [comparaison des deux anciens modèles](Fitness_Forge_Avant_Apres.png) concerne uniquement la 3D.

- [Inventaire et utilisation des 23 démonstrations](docs/demonstrations.md)
- [Instructions de génération des planches](docs/prompts-photos.md)
- [Plan d’entraînement A, B et C](Fitness_Forge_3_jours.md)
- [Prompt Android](Prompt_Fitness_Forge_v2.md)
- [Catalogue des médias](Demonstrations/catalogue.json)

Les planches sont des illustrations générées par IA. Certains détails des appareils et des prises varient entre les vues. Fais vérifier les gestes et les réglages sur place avec un coach. Les démonstrations sont intégrées à l’application Android et restent à relire par un professionnel.

## Contrôles sur PC

- La visionneuse a été testée hors ligne dans Chrome avec Playwright, avec et sans rendu WebGL, de 320 à 1 536 pixels de large. Les tests parcourent les 23 planches et les 46 positions, chaque fiche et ses étapes, la recherche, la navigation, la lecture et les variantes de caméra.
- Les contrôles automatisés vérifient les distances articulaires et les sauts de trajectoire à 121 instants par mouvement en excluant les coupes de changement de côté. Le contrôle des vidéos décode les 4 128 images avec FFmpeg et vérifie une variation de l’image dans chaque scène. Ces tests portent sur le rendu et le fonctionnement.
- L’utilisation sur un téléphone, TalkBack, l’intégration Android et la correspondance avec les machines du club restent à vérifier.
