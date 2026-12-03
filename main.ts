// Package the static game and its real browser captures for the house dossier.
import {cpSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {resolve,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildDossier} from './vendor/makefun-game.ts';

const source=fileURLToPath(new URL('.',import.meta.url));
const destination=resolve(process.env.MAKEFUN_OUTPUT_DIR||'/output');
const sourceRoot=resolve(source);
if(destination===sourceRoot||sourceRoot.startsWith(destination+sep)||destination.startsWith(sourceRoot+sep))throw new Error('Choose an output directory outside the source tree.');
mkdirSync(destination,{recursive:true});
for(const folder of ['game','screenshots']){
 const target=join(destination,folder);
 rmSync(target,{recursive:true,force:true});
 cpSync(join(source,folder),target,{recursive:true});
}
const dossier=buildDossier(destination,{
 text_max_bytes:163840,
 screenshots:{max:4,max_bytes:262144},
 game_max_files:993,
 game_max_bytes:50331648,
 game_path_max_bytes:1000,
});
writeFileSync(join(destination,'dossier.json'),dossier);
console.log(`Meaning Ladder packaged: game, four scene captures, and ${Buffer.byteLength(dossier)} dossier bytes.`);
