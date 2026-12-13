<h1 align="center">Fitness Forge</h1>

<p align="center"><strong>Trois séances de musculation par semaine, 23 exercices guidés et ton carnet d’entraînement sur Android.</strong><br>Gratuit · En français · Hors ligne · Sans compte ni publicité</p>

<p align="center">
  <a href="https://github.com/raphaelmounirpro-creator/Fitness-Forge-/raw/refs/heads/apk/Fitness-Forge.apk"><img src="docs/telecharger-apk.svg" width="600" alt="Télécharger l’APK de Fitness Forge pour Android · 23,6 Mo"></a>
</p>

<p align="center">
  <strong><a href="https://github.com/raphaelmounirpro-creator/Fitness-Forge-/raw/refs/heads/apk/Fitness-Forge.apk">Lien direct · Fitness-Forge.apk</a></strong><br>
  Android 8 ou plus récent · Version de test 2.0.0-alpha02 · <a href="https://github.com/raphaelmounirpro-creator/Fitness-Forge-/blob/apk/SHA256SUMS.txt">Empreinte SHA-256</a>
</p>

## Installer Fitness Forge

Sur ton téléphone Android, touche le bouton orange, puis ouvre **Fitness-Forge.apk** dans **Téléchargements** et choisis **Installer**. Si Android demande une autorisation, vérifie que le fichier provient de ce dépôt avant de poursuivre.

**Tes séances restent sur ton téléphone.** Désinstaller cette version efface son journal. Si tu utilises déjà Mon Coach Sport, garde-le pour consulter ton ancien historique. Les deux applications fonctionnent séparément.

<p align="center">
  <a href="dist/captures/Accueil.png"><img src="dist/captures/Accueil.png" width="31%" alt="Accueil avec les trois séances A, B et C"></a>
  <a href="dist/captures/Seance-alpha02.png"><img src="dist/captures/Seance-alpha02.png" width="31%" alt="Squat à levier, saisie de la série et minuteur de repos"></a>
  <a href="dist/captures/Progres.png"><img src="dist/captures/Progres.png" width="31%" alt="Progrès et nombre de séries par groupe musculaire"></a>
</p>

## Ta première séance, pas à pas

1. **Choisis ta séance.** Dans **Accueil**, sélectionne A, B ou C. Touche **Échauffement** pour lire les consignes, puis **Démarrer la séance**. L’application te propose la séance suivante après chaque bilan terminé.
2. **Observe le mouvement.** Touche **Voir la démonstration** pour comparer les deux positions, lire les consignes et regarder la vidéo 3D au ralenti. Si une machine est occupée, **Modifier l’exercice** propose les variantes disponibles avant la première série validée.
3. **Note ce que tu as fait.** Touche les chiffres ou utilise **−** et **+** pour saisir la charge et les répétitions. Pour la planche, indique la durée en secondes. Les chiffres grisés sont des exemples. Tu peux conserver la position du siège dans **Machine, réglages et notes**.
4. **Valide ta série.** Le chrono de repos démarre et la série suivante s’affiche. Tu peux retirer 15 secondes, ajouter 30 secondes ou mettre le chrono en pause. **Liste** te permet de revenir à une série pour la corriger.
5. **Termine ou reprends plus tard.** La flèche de retour met la séance en pause. Tu la retrouveras dans **Accueil**. Pour la clôturer, ouvre **Bilan**, ajoute tes minutes de cardio si nécessaire et touche **Terminer la séance**. Même si tu t’arrêtes avant la fin, les séries validées comptent.

> **Que signifie RIR ?** C’est le nombre de répétitions que tu aurais encore pu faire avec une bonne technique. Si tu t’arrêtes à 10 et que tu penses pouvoir en faire encore 2, indique **10 répétitions** et **RIR 2**. En cas de doute, laisse le champ vide.

## Une semaine avec Fitness Forge

Le programme de huit semaines fait travailler tout le corps. Tu peux par exemple alterner les séances le lundi, le mercredi et le vendredi.

| Séance | Mouvements principaux | Séries |
| :---: | --- | :---: |
| **A** | Presse à cuisses, poussée, tirage vertical et gainage | 12 |
| **B** | Squat à levier, rowing et travail des hanches. Biceps et triceps en option | 10 à 12 |
| **C** | Presse à cuisses, tirages et développé pour les épaules | 12 |

Dans **Progrès**, retrouve ton journal et le nombre de séries par groupe musculaire sur les sept derniers jours. Une même série peut compter pour plusieurs groupes. Tu gardes la main sur tes charges, l’application ne les augmente jamais automatiquement.

[Consulter le programme complet et ses variantes](Fitness_Forge_3_jours.md)

## Apprendre les 23 exercices

Dans **Exercices**, cherche un mouvement ou un muscle, même en dehors d’une séance. Chaque fiche associe deux positions illustrées, des consignes étape par étape et une animation 3D. Tout est déjà dans l’APK.

[Voir les 23 exercices en images](Fitness_Forge_23_exercices.jpg) · [Exemple de fiche](dist/captures/Fiche.png) · [Lecture au ralenti](dist/captures/Ralenti.png)

Les images ont été générées par IA sur des machines génériques. Certains détails peuvent différer du matériel de ta salle. Les démonstrations restent à relire par un professionnel. Fais vérifier tes réglages et tes appuis sur place.

<details>
<summary><strong>Consulter les démonstrations sur ordinateur</strong></summary>

Télécharge [la visionneuse autonome](https://github.com/raphaelmounirpro-creator/Fitness-Forge-/raw/refs/heads/main/Demonstrations/Fitness%20Forge%20-%20Gestes%203D.html) et ouvre le fichier HTML dans un navigateur avec JavaScript activé. Choisis **Comparer** pour afficher les deux positions ou **Animation 3D** pour suivre le geste. Après téléchargement, la visionneuse fonctionne hors ligne.

La [galerie](<Demonstrations/Les 23 exercices.html>) fonctionne avec le dossier complet de démonstrations. Tu peux aussi parcourir les [23 planches PNG](Demonstrations/photos), les [23 clips MP4](Demonstrations/videos) et la [comparaison des deux modèles 3D](Fitness_Forge_Avant_Apres.png).

[Inventaire des démonstrations](docs/demonstrations.md) · [Instructions des planches](docs/prompts-photos.md) · [Catalogue des médias](Demonstrations/catalogue.json)

</details>

<details>
<summary><strong>Compilation, tests et limites de la version Android</strong></summary>

Le [pilote Android](docs/parite-v2.md) utilise l’identifiant `be.moncoachsport.forge.dev` et une signature de débogage. La branche [apk](https://github.com/raphaelmounirpro-creator/Fitness-Forge-/tree/apk) contient le fichier téléchargeable et son empreinte. Les clés de signature restent hors du dépôt.

Avec JDK 17 et le SDK Android 36, lance cette commande sous Windows. Sous Linux, remplace `.\gradlew.bat` par `./gradlew`.

```powershell
.\gradlew.bat :core:domain:test :app:assembleDebug :app:assembleDebugAndroidTest :app:lintDebug
```

L’APK est généré dans `app/build/outputs/apk/debug/`. Le lanceur facultatif `forge.bat` utilise le cache hors ligne de Sport sur le poste de développement. Le [modèle GitHub Actions](docs/ci/android.yml) est inactif.

Les 9 tests JVM et les 4 tests sur émulateur Android 11 ont réussi. Les [captures](dist/captures) utilisent des données fictives. La validation sur téléphone physique et avec TalkBack reste à faire.

La visionneuse a été testée hors ligne dans Chrome avec Playwright, avec et sans WebGL, de 320 à 1 536 pixels de large. Les contrôles portent sur les 46 positions, la navigation, la lecture, les trajectoires et le décodage des 4 128 images vidéo avec FFmpeg.

[Protocole de test](docs/tests-pilote.md) · [Périmètre et limites](docs/parite-v2.md) · [Cahier des charges](Prompt_Fitness_Forge_v2.md)

</details>
