// A small in-house DevTools client; no browser package is needed.
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
export async function browser(){
 const profile=await mkdtemp(join(tmpdir(),'meaning-browser-'));
 const proc=spawn('/usr/bin/chromium',['--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--window-size=1280,720','about:blank'],{stdio:['ignore','ignore','pipe']});
 let logs='';
 const endpoint=await new Promise((yes,no)=>{
  const timeout=setTimeout(()=>no(new Error('Chromium did not expose DevTools: '+logs)),12000);
  proc.stderr.on('data',data=>{logs+=data;const match=logs.match(/DevTools listening on (ws:\/\/\S+)/);if(match){clearTimeout(timeout);yes(match[1]);}});
  proc.once('exit',code=>{clearTimeout(timeout);no(new Error(`Chromium exited ${code}: ${logs}`));});
 });
 const address=new URL(endpoint);const pages=await (await fetch(`http://${address.host}/json/list`)).json();
 const ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
 await new Promise((yes,no)=>{ws.onopen=yes;ws.onerror=no;});
 let id=0;const pending=new Map(),events=[];
 ws.onmessage=({data})=>{const msg=JSON.parse(data);if(msg.id){const p=pending.get(msg.id);pending.delete(msg.id);if(msg.error)p.reject(new Error(JSON.stringify(msg.error)));else p.resolve(msg.result);}else events.push(msg);};
 const call=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;pending.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});
 const evaluate=async(expression)=>{const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 await call('Runtime.enable');await call('Network.enable');await call('Page.enable');
 await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});
 return {call,evaluate,events,async goto(url){await evaluate('window.render_game_to_text=undefined');await call('Page.navigate',{url});for(let i=0;i<100;i++){try{if(await evaluate('document.readyState === "complete" && !!window.render_game_to_text'))return;}catch{/* The page may be swapping execution contexts. */}await new Promise(r=>setTimeout(r,50));}throw new Error('Game failed to become ready');},async close(){ws.close();proc.kill('SIGTERM');await new Promise(r=>proc.once('exit',r));await rm(profile,{recursive:true,force:true});}};
}
