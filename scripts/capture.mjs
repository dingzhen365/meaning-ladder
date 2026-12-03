import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,readFile,stat,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {serve} from './serve.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export const scenes=[['1-start.jpg','start'],['2-play.jpg','play'],['3-near.jpg','near'],['4-finish.jpg','finish']];
function run(command,args){
 return new Promise((yes,no)=>{
  const p=spawn(command,args,{stdio:['ignore','pipe','pipe']});let log='';
  p.stdout.on('data',d=>log+=d);p.stderr.on('data',d=>log+=d);
  const timer=setTimeout(()=>{p.kill('SIGKILL');no(new Error(`${command} exceeded 30 seconds\n${log}`));},30000);
  p.on('error',e=>{clearTimeout(timer);no(e);});p.on('exit',code=>{clearTimeout(timer);if(code===0)yes(log);else no(new Error(`${command} exited ${code}\n${log}`));});
 });
}
export function jpegSize(bytes){
 if(bytes[0]!==255||bytes[1]!==216)throw new Error('Not a JPEG');
 let i=2;
 while(i<bytes.length){if(bytes[i++]!==255)continue;const marker=bytes[i++];if(marker===217||marker===218)break;if(marker===0||marker===255)continue;const length=bytes.readUInt16BE(i);if([192,193,194].includes(marker))return {width:bytes.readUInt16BE(i+5),height:bytes.readUInt16BE(i+3)};i+=length;}
 throw new Error('JPEG has no size header');
}
export async function capture(){
 const server=await serve(0);const temp=await mkdtemp(join(tmpdir(),'meaning-shots-'));
 try{
  await mkdir(join(root,'screenshots'),{recursive:true});
  for(const [filename,scene] of scenes){
   const png=join(temp,scene+'.png'),profile=join(temp,scene+'-profile'),output=join(root,'screenshots',filename);
   await run('/usr/bin/chromium',['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--hide-scrollbars','--force-device-scale-factor=1',`--user-data-dir=${profile}`,'--window-size=1280,720','--virtual-time-budget=1500',`--screenshot=${png}`,`http://127.0.0.1:${server.address().port}/?shot=${scene}&seed=1`]);
   // Re-encode the unmodified browser frame; never draw or composite a shot.
   await run('ffmpeg',['-v','error','-y','-i',png,'-frames:v','1','-q:v','3',output]);
   const bytes=await readFile(output),size=jpegSize(bytes);if(size.width!==1280||size.height!==720||bytes.length>262144)throw new Error(`Screenshot cap failed: ${filename} ${JSON.stringify(size)} ${bytes.length} bytes`);
   console.log(`${filename}: JPEG ${size.width}×${size.height}, ${(await stat(output)).size} bytes`);
  }
 }finally{await new Promise(r=>server.close(r));await rm(temp,{recursive:true,force:true});}
}
if(process.argv[1]===fileURLToPath(import.meta.url))await capture();
