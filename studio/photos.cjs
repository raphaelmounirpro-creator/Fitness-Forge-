const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process')
const ffmpeg=process.env.FFMPEG||path.resolve('../AudioForge/src-tauri/binaries/ffmpeg.exe')
const cues={
 F1:'Déplie les jambes sans verrouiller les genoux. Les talons restent en appui et le bassin au dossier.',
 F2:'Suis les poignées depuis la poitrine. Le dos reste en contact avec le dossier.',
 F3:'Les coudes descendent de chaque côté du buste. La barre passe devant le visage.',
 F4:'Les cuisses restent sur le siège. Le rouleau suit l’arrière des jambes vers le bas.',
 F5:'Suis le coude qui monte sur le côté. Garde de l’espace entre l’épaule et l’oreille.',
 F6:'Une fois les genoux décollés, cherche une ligne continue des épaules aux talons.',
 F7:'Observe les hanches descendre avec les épaules. Les talons gardent le contact avec la base.',
 F8:'Repère le déplacement du dossier le long des rails. Les pieds restent à plat sur la plateforme.',
 F9:'Les coudes reculent le long des côtes. La poitrine reste en appui sur le coussin.',
 F10:'Les deux mains montent ensemble au-dessus du haut de la poitrine. Les pieds restent au sol.',
 F11:'Suis la montée du bassin. En haut, les épaules, les hanches et les genoux forment une ligne.',
 F12:'Observe les avant-bras se replier. Les coudes restent près des côtes.',
 F13:'Suis la corde vers les cuisses. Les avant-bras bougent, les coudes restent près du buste.',
 F14:'La poignée se rapproche du ventre. Le buste garde la même inclinaison.',
 F15:'Les poignées partent près des épaules et montent au-dessus de la tête. Le dos reste soutenu.',
 F16:'Les mains décrivent deux arcs vers le centre de la poitrine. Garde une légère flexion des coudes.',
 F17:'À l’aller, pousse avec les jambes, ouvre le buste puis tire avec les bras. Inverse cet ordre au retour.',
 F18:'Le rouleau repose devant les tibias. Il monte avec les pieds pendant que les cuisses restent posées.',
 F19:'Observe les côtes se rapprocher du bassin. Les mains restent près des tempes.',
 R1:'Suis le pied qui repousse la plateforme vers l’arrière. Garde le bassin face au support.',
 M1:'Regarde les deux talons quitter le sol ensemble. Les mains aident à garder l’équilibre.',
 M2:'Les talons montent ensemble. Les haltères restent le long du corps, sans balancer.',
 G1:'Tends le bras droit et la jambe gauche. Garde la main gauche et le genou droit au sol, puis inverse les côtés.'
}
function metadata(root,id,steps){
 const file='photos/'+id+'.png',bytes=fs.readFileSync(root+file)
 const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20)
 if(bytes.toString('ascii',1,4)!=='PNG'||!cues[id]||Math.min(width,height)<900)throw Error('Planche invalide '+id)
 const layout=width>height?'pair':'stack',step=({F6:2,F17:3})[id]||1
 const action=({F5:'Élévation',F17:'Arrivée',R1:'Poussée',G1:'Extension'})[id]||steps[step].label
 return {file,width,height,layout,step,action,tip:cues[id],source:'ImageGen · illustration IA'}
}
function encode(file){
 const r=spawnSync(ffmpeg,['-loglevel','error','-i',file,'-frames:v','1','-c:v','libwebp','-quality','92','-f','webp','pipe:1'],{maxBuffer:5e6,windowsHide:true})
 if(r.error||r.status||r.stdout.toString('ascii',8,12)!=='WEBP')throw r.error||Error(String(r.stderr))
 return 'data:image/webp;base64,'+r.stdout.toString('base64')
}
module.exports={metadata,encode}
