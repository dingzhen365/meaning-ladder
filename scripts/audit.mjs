// Check the artifact limits, then prove two independent hand-ins have identical bytes.
import {readdir,lstat,readFile,mkdtemp,rm} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {jpegSize,scenes} from './capture.mjs';
const root=dirname(dirname(fileURLToPath(import.meta.url)));
let count=0,total=0;
async function walk(folder){
 for(const entry of await readdir(folder,{withFileTypes:true})){
  const path=join(folder,entry.name),s=await lstat(path);count++;
  assert.ok(!s.isSymbolicLink()&&(s.isDirectory()||s.isFile()),'Only plain files and folders');
  assert.ok(Buffer.byteLength(path.slice(root.length+6))<=1000);
  if(s.isDirectory())await walk(path);else total+=s.size;
 }
}
await walk(join(root,'game'));assert.ok(count<=993);assert.ok(total<=50331648);
const indexSize=(await lstat(join(root,'game/index.html'))).size;assert.ok(indexSize<=1048576);
console.log(`game/: ${count} entries, ${total} bytes; index.html: ${indexSize} bytes — within caps`);
const names=(await readdir(join(root,'screenshots'))).sort();
if(JSON.stringify(names)!==JSON.stringify(scenes.map(s=>s[0]))){console.error('BLOCKED: four real screenshots are required before dossier verification. Found: '+names.length);process.exitCode=1;}else{
 for(const name of names){const b=await readFile(join(root,'screenshots',name));assert.deepEqual(jpegSize(b),{width:1280,height:720});assert.ok(b.length<=262144);console.log(`${name}: ${b.length} bytes — JPEG 1280×720`);}
 const temp=await mkdtemp(join(tmpdir(),'meaning-audit-'));
 try{
  const buffers=[];
  for(const label of ['a','b']){
   const result=spawnSync(process.execPath,[join(root,'main.ts')],{cwd:root,env:{...process.env,MAKEFUN_OUTPUT_DIR:join(temp,label)},encoding:'utf8'});
   assert.equal(result.status,0,result.stderr);console.log(result.stdout.trim());
   const bytes=await readFile(join(temp,label,'dossier.json'));JSON.parse(bytes);buffers.push(bytes);
  }
  assert.ok(buffers[0].equals(buffers[1]),'Dossier bytes must match');
  console.log('Dossier determinism PASS: SHA-256 '+createHash('sha256').update(buffers[0]).digest('hex'));
 }finally{await rm(temp,{recursive:true,force:true});}
}
