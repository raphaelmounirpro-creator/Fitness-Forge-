# Fitness Forge Android · État de la version de test

La référence est Mon Coach Sport 0.10.0, révision locale `64288a84325bc820eed2c5167ef4f5e5e0ffdfda`. Les sources de Sport restent intactes. Les intitulés et consignes de F1 à F19 proviennent du guide corrigé. Les planches et les clips du [catalogue](../Demonstrations/catalogue.json) sont illustratifs et en attente de relecture professionnelle.

## Périmètre du pilote 2.0.0-alpha05

Le [modèle de la presse à cuisses F1](../dist/captures/F1-alpha04.png) sert de référence aux [23 vidéos](../dist/captures/Videos-alpha05.jpg). Cette version remplace les 22 autres clips et les 80 vues associées dans la visionneuse. Les séries, les consignes, les durées, les planches et les références du guide restent identiques.

Chaque fiche permet de passer des [deux positions en photo](../dist/captures/Photos-alpha03.png) à la [démonstration 3D](../dist/captures/Video-alpha05.png). Les 23 clips reprennent les couleurs et les matières des planches. La phase, la consigne et les indications de respiration apparaissent sous le mouvement. Les fichiers vidéo sont inclus dans le pilote pour permettre la lecture hors ligne, en vitesse normale ou à demi-vitesse.

L’[écran de séance](../dist/captures/Seance-alpha02.png) réunit la progression, la photo, la consigne et les champs de saisie. Les valeurs d’exemple ne sont pas enregistrées. « Modifier l’exercice » ouvre les variantes disponibles pour le mouvement tant qu’aucune de ses séries n’est validée. Le chronomètre apparaît pendant le repos et peut être relancé manuellement.

| Fonction de la 0.10.0 | Écran ou module Fitness Forge | Disponible dans le pilote | Suite prévue |
|---|---|---|---|
| Prochaine séance | feature/home | Rotation selon la dernière fin, choix A/B/C, début de cycle à la première séance, reprise | Objectifs, cartes personnalisées, fin de cycle |
| Programme et adaptations | core/domain et Programme | Plan équilibré sur 8 semaines, 34 à 36 séries de base et options, variantes ponctuelles, échauffement | Les deux anciens programmes, préférences permanentes, adaptations de volume et PDF |
| Saisie guidée | feature/workout | Liste et passage automatique, charge totale ou par côté, M2 par haltère, F6 en secondes, R1/F5/G1 avec validation des deux côtés, réserve et notes | Profils de machine, incréments personnalisés, troisième série, progression et records |
| Brouillons et pauses | core/data | Saisies en cours enregistrées localement, un entraînement actif, conservation des séances interrompues, temps de pause déduit | Import des données historiques, brouillon de correction d’une série déjà validée |
| Repos | feature/workout | Départ après validation, durée basse de la plage, pause et reprise, +30 et −15 secondes, échéance persistée | Notification verrouillée, son, alarme, redémarrage du système |
| Fiches | feature/exercises | 23 fiches, recherche, comparaison, consignes par phase, clips MP4 et extraits du guide | Favoris, niveaux, zoom, liens personnels, validation sur le matériel du club |
| Bilan et journal | feature/progress | Fin complète ou partielle explicite, minutes de cardio, notes, journal dépliable, séries directes des sept derniers jours | Courbes, bilans de récupération, activité extérieure et mesures |
| Données et export | core/data | Base Room isolée et instantané des prescriptions | Base historique v4, migration, JSON, CSV et restauration à tester sur copies |
| Système et préférences | app et core/designsystem | Thème graphite, écran maintenu allumé en séance | Réglages, widget, tuile, rappel, thèmes, accessibilité avancée |

## Stockage et limites

L’identifiant du pilote est `be.moncoachsport.forge.dev`. Le code de version est 20. La variante de production est désactivée. Le pilote ne lit ni ne remplace la base `sport.db`. Le fichier `forge-pilot.db` emploie son propre schéma version 1. Les exercices et séries sont liés par clés étrangères et chaque mutation de séance est transactionnelle. Une série sans horodatage de validation reste un brouillon. Une correction de série validée demande une confirmation. La fermeture d’une correction avant confirmation conserve l’ancienne valeur.

Les données de ce pilote sont locales, sans transfert automatique vers la future version de production. Une désinstallation les efface. Conserver Mon Coach Sport pour l’historique réel. La migration nécessitera une copie de base v4 de test, une comparaison des contenus avant et après, les tests des formats historiques et la vérification d’une mise à jour signée.

Le plan [fitness-forge-3j.v1.json](../core/domain/src/main/resources/programs/fitness-forge-3j.v1.json) décrit les créneaux par code, nombre de séries, minimum, maximum, repos minimum et maximum en secondes, puis facultativement le caractère optionnel et la condition. Les clés des variantes combinent la lettre du jour et l’index du créneau à partir de zéro. L’unité et les groupes sont résolus avant l’enregistrement de la séance.

## Parcours de contrôle

Le [protocole reproductible](tests-pilote.md) inclut une relance du processus entre les deux visites. Le pilote utilise la pile disponible localement, sans mise à jour des bibliothèques. La navigation et l’assemblage des dépendances restent dans le module app. Les modules de fonctionnalités utilisent les composants de core/designsystem. Les données JSON du plan se trouvent dans les ressources JVM du domaine. Les clips, les planches et le guide sont embarqués dans le paquet Android.

1. Sur un émulateur vide, ouvrir la séance A et saisir une charge avec virgule et les répétitions. Ouvrir la fiche du leg curl dans la liste, comparer la flexion puis revenir à la première série.
2. Valider la série, ajuster le repos puis remplir une partie de la deuxième série. Recréer l’activité, mettre la séance en pause et arrêter le processus.
3. Relancer, contrôler la reprise et le brouillon, terminer la deuxième série et enregistrer le bilan partiel. Contrôler le journal et la proposition de B.
4. Dans la liste de B, choisir le Rear Kick. Vérifier qu’une seule jambe ne permet pas de confirmer et que la seconde débloque la validation.
5. Contrôler l’accès local aux 23 images et aux 23 vidéos. Vérifier le manifeste de l’APK et sa signature de test.
