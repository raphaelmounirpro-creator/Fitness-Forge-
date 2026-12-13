# Fitness Forge Android

Travailler en français. Lire Prompt_Fitness_Forge_v2.md et docs/parite-v2.md pour le périmètre et les écarts. Adapter l’effort au changement et exécuter les tests pertinents avant livraison.

- Application hors ligne, sans compte, publicité, télémétrie ni permission INTERNET. Aucune augmentation automatique des charges.
- Le dépôt voisin Sport est une référence en lecture seule. La base sport.db et les données de la 0.10.0 sont à préserver. Aucune migration destructive. Identité cible be.moncoachsport, code supérieur à 15. Garder la version pilote séparée avec le suffixe .forge.dev tant que la migration v4 et la signature ne sont pas validées.
- Ne pas installer sur un téléphone, publier, pousser, créer de tag ou signer pour la production sans accord. Ne jamais archiver de clé ou de données personnelles.
- Distinguer les planches générées, le guide historique et les clips 3D. Conserver les références et le statut de relecture professionnelle.
- Architecture Kotlin, modules core pour modèles, règles JVM, données Room et composants Compose, feature pour les écrans, app pour l’assemblage. Les versions du pilote correspondent aux outils disponibles hors ligne dans gradle/libs.versions.toml. SDK 36, min 26, JDK 17, Gradle 8.13.
- Windows avec les outils locaux, lancer `./forge.bat :core:domain:test :app:assembleDebug :app:assembleDebugAndroidTest`, puis `./forge.bat :app:lintDebug`. Avec un SDK et un JDK configurés, utiliser gradlew.bat et les mêmes tâches.
- Les tests instrumentés s’exécutent sur un émulateur isolé, jamais sur le téléphone. Distinguer code, build, tests locaux, émulateur et validation physique.
