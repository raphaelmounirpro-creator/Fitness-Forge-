const fs=require('fs'),{bundle}=require('./tooling.cjs')
const root='Demonstrations/',read=file=>fs.readFileSync(file,'utf8')
const data=JSON.parse(read(root+'catalogue.json'))
const {metadata,encode}=require('./photos.cjs')
if(data.fps!==30 || data.exercises.length!==23) throw Error('Relancer le rendu complet des 23 exercices')
data.visualRevision=5
const cameras=new Map(require('./catalog.cjs').list.map(d=>[d.id,d.camera]))
const rows=[]
for(let d of data.exercises){
 // A single-exercise export leaves the full catalogue in place.
 d.camera=cameras.get(d.id)
 if(d.id==='R1')d.fix='Raccourcis le trajet. Fais les deux côtés avant de valider la série.'
 if(d.id==='F17')d.fix='Vise les côtes basses. Revois les six temps au ralenti.'
 d.steps.forEach((s,i)=>s.image='etapes/'+d.id+'/'+(i+1)+'.webp')
 const yaw=d.camera[3],angle=Math.abs(yaw)<21?'Profil décalé':yaw>65?'Face décalée':yaw<0?'Trois quarts arrière':'Trois quarts'
 d.photo=metadata(root,d.id,d.steps)
 rows.push('| '+[d.id,d.title,d.source,angle+' ('+yaw+'°)',d.steps.map(s=>s.label).join(' → '),'[PNG](../Demonstrations/'+d.photo.file+')','[MP4](../Demonstrations/'+d.file+')','À relire','—'].join(' | ')+' |')
}
fs.writeFileSync(root+'catalogue.json',JSON.stringify(data,null,2))
require('./gallery.cjs')(root,data.exercises)
for(let d of data.exercises){
 d.images=d.steps.map(s=>'data:image/webp;base64,'+fs.readFileSync(root+s.image).toString('base64'))
 d.photo.src=encode(root+d.photo.file)
}
fs.writeFileSync('studio/embedded.json',JSON.stringify(data))
const code=bundle("import './studio/viewer.js'").replace(/<\/script/gi,'<\\/script')
const license=read('node_modules/three/LICENSE')
fs.writeFileSync(root+'Fitness Forge - Gestes 3D.html',read('studio/shell.html').replace('/*BUNDLE*/',()=>code)+'\n<!-- Three.js\n'+license+'-->')
fs.mkdirSync('docs',{recursive:true})
const guide=`# Fitness Forge · Démonstrations en photos et en 3D

**Édition 5 · Français · 13 décembre 2026**

La [presse à cuisses F1](../Demonstrations/videos/F1.mp4) sert de référence aux 22 autres démonstrations. L’athlète garde les mêmes traits et la même tenue. La main suit la forme de la poignée ou se pose à plat selon l’exercice.

Chaque fiche associe deux positions en style photo à une animation 3D. Les 23 planches ont été générées avec ImageGen à partir de la référence fournie pour la presse à cuisses. L’athlète porte un t-shirt orange et un short bleu marine sur fond clair. Les traits, les prises et certains détails mécaniques peuvent varier d’une position à l’autre. Les images servent de repères visuels. Fais confirmer les réglages sur la machine de ta salle.

Ouvre [la visionneuse](../Demonstrations/Fitness%20Forge%20-%20Gestes%203D.html) dans Chrome ou Edge. Elle contient les planches, le moteur 3D et les images de secours. Elle fonctionne sans compte, connexion, installation ou serveur. Choisis une séance pour retrouver son ordre. Les variantes et le rameur restent dans « Tous ».

Dans « Photos », lis la planche de haut en bas ou de gauche à droite selon l’indication. Choisis « Départ » puis la position suivante pour les voir en grand. Clique sur la photo pour agrandir le lecteur. Les flèches du clavier permettent de comparer les positions. « Animation 3D » montre les phases intermédiaires, le retour et les deux côtés pour les exercices unilatéraux. Sélectionner une étape absente de la planche ouvre cette étape en 3D.

Lire à vitesse normale, à la moitié ou au quart de la vitesse. Choisir une étape pour s’y arrêter, utiliser les touches fléchées pour avancer image par image. Glisser sur le modèle pour tourner. « Trajet » trace le déplacement d’un point mobile. Le cercle identifie le repère à observer. Les angles sont donnés par rapport au profil. Les positions peuvent se superposer sous certains angles. Le bouton « Vue initiale » rétablit le cadrage prévu.

## Inventaire

Le statut et le relecteur concernent la validation par un professionnel du sport. Les machines sont schématiques. Aucun modèle Technogym précis ni aucune procédure de verrouillage ne sont reproduits. Pour le travail d’un côté à la fois, le changement de poste est une coupe entre deux démonstrations. Pour la planche, le maintien est abrégé. Les durées de lecture ne remplacent pas les consignes du programme.

| ID | Geste ou poste | Référence | Vue vidéo | Phases | Photos | Clip | Statut | Relecteur |
|---|---|---|---|---|---|---|---|---|
`+rows.join('\n')+`

## Supports et intégration Android

- Le champ photo de chaque fiche contient le chemin du PNG original, ses dimensions et la disposition. « pair » indique deux vues côte à côte, « stack » deux vues superposées. La première moitié correspond au départ, la seconde à l’index step dans steps (à partir de zéro). Le champ tip indique le point à observer. Les [instructions de génération](prompts-photos.md) reprennent la composition de chaque planche. La visionneuse embarque des copies WebP de mêmes dimensions.
- Les 23 clips sont des animations H.264 sans son, 1 080 × 1 080 px, 30 images/s. La démonstration dure 10 secondes, ou 18 secondes pour les deux côtés et le rameur. Le nom, la phase du geste et la consigne sont incrustés. Les conseils de respiration suivent la phase quand ils sont indiqués. Les 83 vues intermédiaires WebP sont en 1 000 × 800 px.
- Le [catalogue](../Demonstrations/catalogue.json) associe chaque ID aux fichiers relatifs, à la source, aux séances, à la consigne et à la correction. Les images et les textes des étapes s’utilisent sans lecteur vidéo. Multiplier time par duration pour le début de la consigne en secondes, at par duration pour l’arrêt sur la posture. Le tableau days contient les trois séances dans l’ordre du plan équilibré.
- Utiliser uniquement pour le catalogue Fitness Forge. Les anciennes fiches gardent leur identité. L’animation de R1 est distincte du hip thrust. La vue F4 représente le leg curl assis avec rouleau postérieur. Le rameur illustre la coordination seule.
- Accessibilité prévue pour toutes les fiches avec consignes textuelles, étapes sélectionnables, libellés, clavier, pause et lecture manuelle. Vérifier TalkBack et les commandes dans l’application après intégration. Aucune validation sur téléphone ou par un coach n’est incluse.
- Les animations 3D de l’édition 5 reprennent le visage et les matières des planches F1, F5 et F12. Les articulations, les contacts et les trajectoires sont calculés dans la scène 3D. Le repère cerclé et le tracé sont réservés à la visionneuse interactive. La licence MIT de Three.js est jointe au fichier HTML. Les sources pédagogiques restent attribuées à leurs auteurs.
- Références de mouvement dans le [prompt du projet](../Prompt_Fitness_Forge_v2.md), le guide personnel F1–F19 et ClubMachines.kt de la 0.10.0. Compléments [Concept2](https://www.concept2.com/training/rowing-technique), [NHS](https://www.nhs.uk/live-well/exercise/strength-exercises/), [Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/calf-raise/vid-20084681) et [ACE](https://www.acefitness.org/resources/everyone/exercise-library/14/bird-dog/).
`
fs.writeFileSync('docs/demonstrations.md',guide)
console.log(data.exercises.length,'fiches ·',code.length,'octets de script')
