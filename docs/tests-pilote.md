# Contrôler le pilote Android

## Résultats locaux du 13 décembre 2026

La version 2.0.0-alpha05 a été compilée hors ligne. Les neuf tests JVM et les quatre tests instrumentés ont réussi. Android Lint a terminé sans signalement sur la tâche `:app:lintDebug`. L’émulateur de test utilise Android 11, API 30, x86_64, en 720 × 1 600. Le test de reprise inclut un arrêt forcé du processus.

Sur alpha05, [les 23 vidéos](../dist/captures/Videos-alpha05.jpg) utilisent le même athlète détaillé. Par rapport à alpha04, 22 vidéos et 80 vues d’étape ont changé. Les empreintes de F1 et de ses trois vues restent identiques. Le contrôle 3D a vérifié 121 instants par exercice, dont la position des mains sur les poignées latérales du hip thrust F11. Les deux montages locaux de 4 min 22 s, dont le [comparatif avant/après](../dist/captures/Comparaison-alpha05.jpg), ont chacun 23 chapitres et 7 860 images décodées.

Après mise à jour de l’émulateur depuis alpha04 et remise à zéro des données fictives du pilote, Android a décodé deux images de chacun des 23 clips. Sur le [squat à levier F7](../dist/captures/Video-alpha05.png), la lecture normale, la pause, le passage à demi-vitesse sans déplacement de la position de pause, la fin de lecture, la relecture et le retour aux photos ont été vérifiés.

Sur alpha04, la [nouvelle F1](../dist/captures/F1-alpha04.png) a été lue dans l’application à vitesse normale puis au ralenti × 0,5. La [capture sur émulateur](../dist/captures/F1-Android-alpha04.png) montre la poussée. Le contrôle 3D vérifie la position des mains par rapport aux poignées et des chevilles par rapport au plateau à 121 instants. Les empreintes des 22 autres vidéos et des 80 autres vues d’étape sont inchangées depuis alpha03. L’[aperçu des 23 vidéos](../dist/captures/Videos-alpha04.jpg) est extrait des MP4 de la version alpha04.

L’installation d’alpha03 par-dessus alpha02 sur cet émulateur a conservé la séance B et sa série fictive. Le parcours de test a ensuite été rejoué sur une base pilote vierge. Sur la fiche du squat à levier, la lecture normale, la pause, le ralenti × 0,5, la fin de lecture, la relecture et le retour aux photos ont été vérifiés. Les captures [des photos](../dist/captures/Photos-alpha03.png) et [du clip](../dist/captures/Video-alpha03.png) proviennent de cette version.

La [capture du squat à levier](../dist/captures/Seance-alpha02.png) montre la version alpha02 avec des données de test. Le scénario dédié vérifie les boutons « Liste » et « Bilan », l’ouverture de la démonstration et des variantes, la saisie par incréments, les réglages, le décompte et la validation. Il vérifie aussi qu’une valeur d’exemple ne suffit jamais à valider une série. Les autres [captures](../dist/captures) datent de la version alpha01, pour laquelle la lecture de la presse a été contrôlée en lecture normale, en pause et au ralenti.

Sous alpha02, le contrôle visuel de la séance B a aussi couvert le format 600 × 1 230 et les tailles de texte à 130 % et 200 % en 720 × 1 600. Dans ces configurations, les champs sont accessibles en faisant défiler la séance et le bouton de validation reste fixé en bas.

Le paquet local contient 23 planches WebP et 23 clips MP4. Le manifeste ne demande pas INTERNET. La signature de débogage a été vérifiée avec apksigner. Le certificat est identique à celui d’alpha04. Les empreintes SHA-256 des 23 vidéos extraites de l’APK correspondent aux originaux du dossier `Demonstrations/videos`. Le fichier local `dist/SHA256SUMS.txt` accompagne les APK locaux. Aucun essai sur téléphone physique, essai d’installation par-dessus la 0.10.0 ou contrôle sur les API 26 et 36 n’a été réalisé dans ce lot.

Le [modèle GitHub Actions](ci/android.yml) décrit la compilation, les tests JVM, Lint et l’archivage temporaire d’un APK de test. Il reste inactif dans `docs/ci`. Son activation demanderait un envoi vers `.github/workflows/android.yml` avec le droit GitHub `workflow`. Les résultats ci-dessus proviennent des tests locaux.

## Construction

Dans PowerShell à la racine du projet, avec l’outillage PC déjà présent dans le dossier voisin Sport, utiliser la commande suivante.

```powershell
.\forge.bat :core:domain:test :app:assembleDebug :app:assembleDebugAndroidTest :app:lintDebug
```

Le projet utilise le cache des dépendances de Sport en lecture seule. La compilation écrit ses fichiers dans le projet courant. Le lanceur hors ligne n’est pas requis sur un autre ordinateur configuré pour Android. Utiliser alors le wrapper Gradle avec un JDK 17 et le SDK 36.

## Test sur appareil virtuel jetable

Utiliser un émulateur Android vide dédié au test. Les deux étapes sont liées. La première écrit une série fictive et un brouillon en A. La seconde relance le processus, termine A et commence B. Un test ignoré ou un code de statut négatif pour un cas individuel ne valide pas le parcours.

```powershell
$adb = (Resolve-Path '..\Sport\.tools\sdk\platform-tools\adb.exe').Path
$serial = 'emulator-5584'
if ((& $adb -s $serial emu avd name | Select-Object -First 1).Trim() -ne 'ForgeDesign') { throw 'Émulateur ForgeDesign requis' }
$pkg = 'be.moncoachsport.forge.dev'
$runner = "$pkg.test/androidx.test.runner.AndroidJUnitRunner"
& $adb -s $serial install -t app/build/outputs/apk/debug/app-debug.apk
if ($LASTEXITCODE -ne 0) { throw 'Utiliser un émulateur vierge dédié au pilote' }
& $adb -s $serial install -t app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
if ($LASTEXITCODE -ne 0) { throw 'APK de tests indisponible' }
& $adb -s $serial shell am instrument -w -r -e class 'be.fitnessforge.app.WorkoutDesignTest' $runner
& $adb -s $serial shell am instrument -w -r -e class 'be.fitnessforge.app.GymTest#catalogAndMedia,be.fitnessforge.app.GymTest#pilot' $runner
& $adb -s $serial shell am force-stop $pkg
& $adb -s $serial shell am instrument -w -r -e class 'be.fitnessforge.app.GymTest#secondVisit' -e secondVisit true $runner
```

Le test du catalogue vérifie la révision 5, les dimensions des 23 planches, les 83 étapes et la cadence déclarée de 30 images/s. Pour chacun des 23 clips, il contrôle la durée de 10 ou 18 secondes et la définition de 1 080 × 1 080 pixels. Android décode deux images par clip, une au départ et l’autre à 46 % de la durée, ou à 24,5 % pour F5, R1 et G1 afin de rester du premier côté. Le test recherche un changement dans la zone du mouvement en excluant les textes et la barre de lecture. Il ne valide pas la technique du geste. Contrôler visuellement les appuis et le texte du guide. Ouvrir un clip, essayer le ralenti, suspendre, reprendre et revenir aux photos. Une vérification sur téléphone physique reste distincte.

## Vérification des animations

Depuis la racine, suivre les [instructions du studio](../studio/README.md). Pour contrôler les médias existants sans les régénérer, lancer `node studio/verify-poses.cjs`, `node studio/verify-videos.cjs`, puis `node studio/sync-android.cjs`. Le test vidéo décode les 7 860 images à 30 images/s. Il mesure le mouvement dans chaque moitié, en dehors du bandeau de texte, et détecte la tenue orange à chaque étape. Il s’agit d’un contrôle technique. La relecture des gestes par un professionnel reste à faire.

## Fichiers de contrôle

- Rapport des tests JVM dans `core/domain/build/reports/tests/test/index.html`.
- Rapport Lint dans `app/build/reports/lint-results-debug.html`.
- Schéma de la base du pilote dans `core/data/schemas`.
- Fichiers de diffusion locale dans `dist`. Comparer la somme SHA-256 du fichier APK à celle de `SHA256SUMS.txt`.
