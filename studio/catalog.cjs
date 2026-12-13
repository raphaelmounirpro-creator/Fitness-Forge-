const fs=require('fs')
const read=file=>fs.readFileSync(file,'utf8').replace(/\r/g,'')
const prompt=read('Prompt_Fitness_Forge_v2.md')
const {bundle}=require('./tooling.cjs')
const data={}
Function('data',bundle("import {list} from './studio/data.js';data.list=list"))(data)
const rows=prompt.split('\n').filter(l=>/^\| [FRMG]\d+ · /.test(l)).map(l=>l.split('|').slice(1,-1).map(s=>s.trim()))
const days={A:['F1','F2','F3','F4','F5','M1','F6'],B:['F7','F9','F2','R1','G1','F12','F13'],C:['F1','F14','F2','F4','F3','M1','F15']}
const presets={F1:'Poussée',F2:'Poussée',F3:'Tirage',F4:'Flexion',F5:'Élévation',F7:'Descente',F8:'Descente',F9:'Tirage',F10:'Poussée',F11:'Montée',F12:'Flexion',F13:'Extension',F14:'Tirage',F15:'Poussée',F16:'Fermeture',F18:'Extension',F19:'Flexion',R1:'Poussée',M1:'Montée',M2:'Montée',G1:'Extension'}
function phases(d){
 let {id,setup,action,back}=d,dual=['F5','R1','G1'].includes(id),inverse=['F7','F8'].includes(id)
 const start=[0,0,'Départ',setup,'']
 const breathe='Respire librement'
 const out=id==='G1'?breathe:inverse?'Inspire':'Souffle'
 const ret=id==='G1'?breathe:inverse?'Souffle':'Inspire'
 const finish=inverse?'Remontée':'Retour'
 if(id==='F17')return [start,[.08,.25,'1 · Jambes','Pousse sur les pieds, bras encore tendus.'],[.26,.375,'2 · Buste','Ouvre le buste à partir des hanches.'],[.38,.505,'3 · Bras','Ramène la poignée vers les côtes basses.'],[.545,.659,'4 · Bras','Tends les bras pour éloigner la poignée.'],[.67,.79,'5 · Buste','Bascule vers l’avant à partir des hanches.'],[.795,.987,'6 · Genoux','Replie les genoux après le passage des mains.']]
 if(id==='F6')return [start,[.1,.24,'Mise en place',action,breathe],[.29,.5,'Maintien','Garde le bassin stable. Arrête avant de creuser le dos.',breathe],[.72,.96,'Sortie',back,breathe]]
 if(dual){
  let [right,left]=id==='F5'?['Bras droit','Bras gauche']:id==='R1'?['Jambe droite','Jambe gauche']:['Bras droit et jambe gauche','Bras gauche et jambe droite']
  return [start,[.055,.245,right,action,out],[.275,.474,finish,back,ret],[.48,.5,'Autre côté','Reprends tes appuis avant de changer de côté.'],[.555,.747,left,action,out],[.775,.982,finish,back,ret]]
 }
 return [start,[.11,.48,presets[id],action,out],[.55,.97,finish,back,ret]]
}
for(const d of data.list){
 const id=d.id
 const [,setup,description,correction]=rows.find(r=>r[0].startsWith(id+' ·'))
 const [error,fix]=correction.split(' → ')
 const duration=['F5','R1','G1'].includes(id)?12:id==='F17'?10:id==='F6'?9:6.5
 Object.assign(d,{setup,description,error,fix:fix[0].toUpperCase()+fix.slice(1),duration,
  sessions:Object.keys(days).filter(k=>days[k].includes(id)),
  source:id[0]==='F'?'Guide corrigé · page '+(Number(id.slice(1))+8):({R1:'Adaptation personnelle · Rear Kick',M1:'NHS · Calf raises',M2:'Mayo Clinic · Calf raise with dumbbell',G1:'ACE · Bird-dog'})[id],
  file:'videos/'+id+'.mp4',status:'illustration_3d_a_relire'})
 d.steps=phases(d).map(([time,at,label,text,breath=''])=>({time,at,label,text,breath}))
}
module.exports={list:data.list,days}
