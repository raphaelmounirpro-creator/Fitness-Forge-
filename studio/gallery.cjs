const fs=require('node:fs')
module.exports=function gallery(root,exercises){
 const viewer='Fitness%20Forge%20-%20Gestes%203D.html'
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const cards=exercises.map(d=>{
   const {file,width,height,tip,action}=d.photo
   return `<a href="${viewer}#${d.id}" title="${escape(tip)}"><img src="${file}" width="${width}" height="${height}" alt="Départ puis ${action.toLowerCase()}"><div><b>${d.id}</b><h2>${escape(d.title)}</h2></div><p>${escape(tip)}</p></a>`
 })
 const html=`<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' file:; style-src 'unsafe-inline'">
<title>Les 23 exercices · Fitness Forge</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#101c20;background:#fff;font:16px/1.4 'Segoe UI',Arial,sans-serif}
header{background:#12171b;color:white}header>div,main{max-width:1700px;margin:auto;padding:24px clamp(14px,2.4vw,48px)}
header>div{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap}
h1{font-size:clamp(20px,2vw,34px);line-height:1.15;letter-spacing:-.03em;margin:0}
.brand{font:italic 900 1.35rem Arial,sans-serif;letter-spacing:-1px;display:flex;align-items:center;gap:6px}
span{color:#ff7743}.brand svg{width:34px;margin-right:5px}
header a{padding:9px 16px;background:#ff7844;color:#11171b;border-radius:9px;font-weight:650;font-size:15px}
main{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px 18px}
a{display:block;color:inherit;text-decoration:none}
a:focus-visible{outline:3px solid #006066;outline-offset:4px}main a:hover h2{text-decoration:underline;text-underline-offset:3px}
img{display:block;background:#e2ebee;object-fit:contain;width:100%;height:auto;aspect-ratio:1.32;border-radius:10px}
main a div{display:flex;align-items:center;gap:9px;margin:10px 0 0}
h2{font-size:clamp(16px,1.15vw,19px);line-height:1.16;letter-spacing:-.02em;margin:0}
b{background:#142c31;border-radius:5px;color:white;display:inline-block;text-align:center;min-width:37px;font-size:14px;padding:3px 6px}
a p{display:none}aside{background:#142c31;color:#f1f8f6;padding:clamp(18px,2vw,32px);border-radius:10px;display:flex;flex-direction:column;justify-content:center;gap:15px}
aside h2{color:#ff8c59;font-size:1.28rem}p{margin:0}small{color:#c3d6d3;font-size:.86rem}
@media(max-width:1250px){main{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:920px){main{grid-template-columns:repeat(2,minmax(0,1fr))}header a{display:none}}
@media(max-width:560px){main{grid-template-columns:1fr}img{aspect-ratio:auto;max-height:58vh}a p{display:block;margin:7px 0 0;color:#32454b}header>div{padding-block:18px}}
@page{size:A4 portrait;margin:11mm}
@media print{header{display:none}main{display:grid;grid-template-columns:1fr 1fr;gap:6mm 8mm;padding:0}
main a,aside{break-inside:avoid;height:84mm;color:#12171b}a p{display:block;font-size:10pt;margin-top:3px}
img{height:59mm;aspect-ratio:auto}main a div{margin-top:5px}h2{font-size:11pt}b{color:#12171b;border:1px solid;padding:1px}aside h2,small{color:#12171b}}
</style></head>
<body><header><div>
<div class="brand"><svg viewBox="0 0 36 36" aria-hidden="true"><path fill="#ff7844" d="M9 3H36L30 11H15L12 16H27L21 24H9L5 33H0L0 23Z"/></svg>FITNESS <span>FORGE</span></div>
<h1>Les 23 exercices en images</h1><a href="${viewer}">Ouvrir la visionneuse →</a></div></header>
<main>${cards.join('\n')}
<aside><h2>Comment lire les planches</h2><p>Le départ est à gauche ou en haut. La seconde vue montre le geste à réaliser.</p><p>Choisis un exercice pour comparer les positions et suivre le mouvement en 3D.</p><small>Illustrations générées par IA sur du matériel générique. Fais vérifier tes réglages en salle.</small></aside>
</main></body></html>`
 fs.writeFileSync(root+'Les 23 exercices.html',html)
}
