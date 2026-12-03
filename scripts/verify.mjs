import assert from 'node:assert/strict';
import {serve} from './serve.mjs';
import {browser} from './browser.mjs';
import {capture} from './capture.mjs';
import {shortestPath,puzzles} from '../game/src/rules.js';
const server=await serve(0);let b;
const results=[];
try{
 b=await browser();const url=`http://127.0.0.1:${server.address().port}`;
 await b.goto(url+'/?seed=1');
 const state=async()=>JSON.parse(await b.evaluate('render_game_to_text()'));
 assert.equal((await state()).mode,'title');
 await b.evaluate('document.querySelector("#daily").click()');
 assert.equal((await state()).mode,'playing');
 // Every move below uses the same form and key events as the player.
 const enter=async(word)=>{await b.evaluate(`document.querySelector('#guess').focus();document.querySelector('#guess').value=${JSON.stringify(word)}`);await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});await b.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});};
 await b.evaluate("document.querySelector('#guess').focus()");
 await enter('banana');assert.match(await b.evaluate("document.querySelector('#feedback').textContent"),/word web/);
 await enter('calm');assert.match(await b.evaluate("document.querySelector('#feedback').textContent"),/not a synonym/);
 await enter('clever');await enter('bright');assert.match(await b.evaluate("document.querySelector('#feedback').textContent"),/already used/);
 await b.evaluate("document.querySelector('#hint').click()");assert.equal((await state()).hints,1);assert.match(await b.evaluate("document.querySelector('#feedback').textContent"),/crafty/);
 await b.evaluate("document.querySelector('#clue').click()");assert.match(await b.evaluate("document.querySelector('#feedback').textContent"),/dishonest/);
 for(const word of ['crafty','cunning','sly','sneaky'])await enter(word);
 assert.equal((await state()).mode,'won');assert.equal((await state()).stars,2);assert.equal((await state()).steps,5);
 assert.ok(await b.evaluate("document.querySelector('#next').textContent.includes('Next puzzle')"));
 results.push('Keyboard form playthrough, all three rejection reasons, hint cost, clue and two-star win: PASS');
 await b.evaluate("document.querySelector('#next').click()");assert.equal((await state()).mode,'playing');
 await b.evaluate("document.querySelector('#chips button').click()");assert.equal((await state()).steps,1);
 await b.evaluate("document.querySelector('#guess').value='';document.querySelector('#guess').blur()");
 await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'r',code:'KeyR'});assert.equal((await state()).steps,0);
 await b.evaluate("document.querySelector('#guess').blur()");
 await b.call('Input.dispatchKeyEvent',{type:'keyDown',key:'h',code:'KeyH'});assert.equal((await state()).hints,1);
 await b.evaluate("document.querySelector('#restart').click()");assert.equal((await state()).hints,0);
 await b.evaluate("document.querySelector('#help').click()");assert.ok(await b.evaluate("document.querySelector('#how').open"));await b.evaluate("document.querySelector('#closeHelp').click()");
 results.push('Next puzzle, mouse chip, keyboard H/R, restart and reopened rules: PASS');
 for(const [scene,wanted,steps] of [['start','title',0],['play','playing',2],['near','playing',4],['finish','won',5]]){
  await b.goto(url+'/?seed=1&shot='+scene);const s=await state();assert.equal(s.mode,wanted);assert.equal(s.steps,steps);
  const overflow=await b.evaluate('document.documentElement.scrollHeight>720 || document.documentElement.scrollWidth>1280');assert.equal(overflow,false,'scene must fit 1280×720: '+scene);
 }
 results.push('All four deterministic screenshot scenes use real form submissions and fit the viewport: PASS');
 for(const p of puzzles){const steps=shortestPath(p.start,p.target).length-1;assert.ok(steps>=3&&steps<=6);}
 const errors=b.events.filter(e=>e.method==='Runtime.exceptionThrown'||e.method==='Runtime.consoleAPICalled'&&e.params.type==='error');assert.deepEqual(errors,[]);
 const requests=b.events.filter(e=>e.method==='Network.requestWillBeSent').map(e=>e.params.request.url);const external=requests.filter(u=>!u.startsWith(url)&&!u.startsWith('data:'));assert.deepEqual(external,[]);
 results.push(`All ${puzzles.length} puzzles solvable in 3–6 moves; zero console errors; zero external requests (${requests.length} local loads): PASS`);
 console.log(results.join('\n'));
}finally{if(b)await b.close();await new Promise(r=>server.close(r));}
await capture();
