import {graph,puzzles,senses,newRound,shortestPath,submit,hint,stars,sequence} from './rules.js';
import {drawWeb} from './web.js';
import {bleep,toggleSound} from './audio.js';
import {stageShot} from './shots.js';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const today=new Date().toISOString().slice(0,10);
const dailySeed=params.has('seed')?(Number(params.get('seed'))>>>0):Number(today.replaceAll('-',''));
let seed=dailySeed,order=sequence(seed),index=0,mode='title',sessionScore=0,freeCount=0;
let state=newRound(order[index]);
let feedback='Two meanings can share one word. Find the bridge.',error=false;
function statsMarkup(){return `<div class="stats"><div><span class="eyebrow">PAR</span><strong>${state.par}</strong></div><div><span class="eyebrow">STEPS</span><strong>${state.trail.length-1}</strong></div><div><span class="eyebrow">STARS</span><strong class="stars" aria-label="${stars(state)} stars">${'★'.repeat(stars(state))}${'☆'.repeat(3-stars(state))}</strong></div></div>`;}
function trailMarkup(){
 return `<ol class="trail" aria-label="Your ladder">${state.trail.map((word,i)=>`<li class="rung ${i===state.trail.length-1?'current':''}"><span class="step-num">${i===0?'START':String(i).padStart(2,'0')}</span><strong>${word}</strong><small>${i?senses.get(state.trail[i-1]+'|'+word):'Your first foothold'}</small></li>`).join('')}${state.won?'':`<li class="rung goal"><span class="step-num">TARGET</span><strong>${state.puzzle.target}</strong><small>Find your way here through meaning</small></li>`}</ol>`;
}
function introMarkup(){return `<div class="intro-tag">FOLLOW THE MEANING</div><h1>MEANING<span>LADDER.</span></h1><p class="hook">Climb from word to word.<br>Change the <b>meaning.</b> Keep the spark.</p><div class="how-card"><span class="eyebrow">HOW TO PLAY</span><div class="rule-line"><span>1</span><p>Each step must be a <b>synonym</b> of the last.<br>No letter swaps. Just shared meanings.</p></div><div class="rule-line"><span>2</span><p><b>Type + Enter</b>, or click a word chip.<br>Shift senses to reach the orange target.</p></div><div class="rule-line"><span>3</span><p>Match par for <b>★★★</b>. Each hint costs a star.<br><b>H</b> hint · <b>R</b> restart, outside the word box.</p></div></div><div class="start-actions"><button class="primary" id="daily">Daily ladder ↗</button><button id="free">Free play</button></div><p class="intro-foot">${graph.size} hand-linked words · ${puzzles.length} puzzles · Easy / Medium / Hard</p><p class="intro-foot">Par ${state.par} · 0 steps · ★★★ · 3 hints remaining</p>`;}
function playMarkup(){return `<div class="ladder-top"><span class="eyebrow">LADDER ${String(index+1).padStart(2,'0')} / ${order.length}</span><span class="tier">${state.puzzle.tier}</span></div><h2>One word.<br>A new direction.</h2>${statsMarkup()}${trailMarkup()}<div class="ladder-actions"><button id="hint" ${state.hints>=3?'disabled':''}>Hint · ${3-state.hints} left <span>↗</span></button><button id="restart">Restart</button></div><p class="hint-note">A hint reveals a next step. Cost: one star.</p>`;}
function winMarkup(){
 const score=roundScore();
 return `<span class="win-badge">✓ TARGET REACHED</span><h2>A shift in meaning.<br>A perfect landing.</h2><div class="win-stars" aria-label="${stars(state)} stars">${'★'.repeat(stars(state))}${'☆'.repeat(3-stars(state))}</div><p class="win-copy">${state.trail.length-1} steps / par ${state.par} · ${state.hints} hint${state.hints===1?'':'s'} used<br>${state.trail.length-1===state.par?'You found a shortest route.':'Every bridge brought you closer.'}</p><div class="score"><strong>${score}</strong><span>POINTS<br>Session total: ${sessionScore}</span></div>${trailMarkup()}<button class="primary next-button" id="next">${index===order.length-1?'Next puzzle · new set':'Next puzzle'} ↗</button><p class="hint-note">${3-state.hints} hints remaining · ${stars(state)} stars earned</p>`;
}
function render(){
 $('board').className=mode==='title'?'title':state.won?'win':'';
 $('edition').textContent=`${seed===dailySeed?'DAILY':'FREE PLAY'} · SEED ${seed}`;
 $('left').innerHTML=mode==='title'?introMarkup():state.won?winMarkup():playMarkup();
 $('startWord').textContent=state.puzzle.start;$('targetWord').textContent=state.puzzle.target;
 $('webCount').textContent=`${state.trail.length} discovered / ${graph.size}`;
 const current=state.trail.at(-1);
 $('choicesTitle').textContent=state.won?'THE LADDER IS COMPLETE':`SYNONYMS OF ${current.toUpperCase()}`;
 $('chips').replaceChildren();
 for(const word of graph.get(current).filter(w=>!state.trail.includes(w))){
  const button=document.createElement('button');button.textContent=word;button.type='button';button.className=state.revealed.includes(word)?'hinted':'';button.disabled=mode==='title'||state.won;button.onclick=()=>tryWord(word);$('chips').append(button);
 }
 $('guess').disabled=mode==='title'||state.won;$('guessForm').querySelector('button').disabled=mode==='title'||state.won;
 $('guess').placeholder=state.won?'Target reached. Beautifully done.':mode==='title'?'Start a ladder to explore…':'Your next synonym…';
 $('feedback').textContent=feedback;$('feedback').className=error?'error':'';
 $('clue').disabled=mode==='title';
 if(mode==='title'){$('daily').onclick=()=>start('daily');$('free').onclick=()=>start('free');}
 else if(state.won){$('next').onclick=next;}
 else{$('hint').onclick=showHint;$('restart').onclick=restart;}
 drawWeb($('web'),state,word=>{if(mode==='playing'&&!state.won)tryWord(word);});
 const trail=document.querySelector('.trail');if(trail)trail.scrollTop=trail.scrollHeight;
}
function start(kind='daily'){
 if(kind==='free'){seed=params.has('seed')?(dailySeed+ ++freeCount)>>>0:(Date.now()>>>0);order=sequence(seed);index=0;state=newRound(order[index]);sessionScore=0;}
 else if(mode==='title'){seed=dailySeed;order=sequence(seed);index=0;state=newRound(order[index]);}
 mode='playing';feedback=`Start with a synonym of ${state.puzzle.start}. One meaning at a time.`;error=false;render();$('guess').focus();
}
function roundScore(){return stars(state)*100+Math.max(0,60-(state.trail.length-1-state.par)*10);}
function tryWord(word){
 if(mode!=='playing'||state.won)return;
 const result=submit(state,word);feedback=result.message;error=!result.ok;
 if(result.ok){$('guess').value='';if(state.won){mode='won';sessionScore+=roundScore();feedback='Connected by meaning. Every link is a synonym.';bleep('win');}else{bleep('step');if(!shortestPath(state.trail.at(-1),state.puzzle.target,state.trail.slice(0,-1)).length)feedback+=' · This branch ends here. Restart to try another route.';}}
 else{bleep('error');$('guessForm').classList.remove('shake');void $('guessForm').offsetWidth;$('guessForm').classList.add('shake');}
 render();if(!state.won)$('guess').focus();
}
function showHint(){
 if(mode!=='playing')return;const word=hint(state);error=false;
 feedback=word?`Try “${word}”. It means ${state.trail.at(-1)}. Hint used: −1 star.`:state.hints===3?'All three hints used. You can still climb.':'No unused route from here. Restart to find another bridge.';render();
}
function restart(){state=newRound(order[index]);mode='playing';feedback='A fresh ladder. Try a different sense.';error=false;$('guess').value='';render();$('guess').focus();}
function next(){index++;if(index>=order.length){index=0;seed=(seed+1)>>>0;order=sequence(seed);}state=newRound(order[index]);mode='playing';feedback=`A new bridge: ${state.puzzle.start} → ${state.puzzle.target}.`;$('guess').value='';error=false;render();$('guess').focus();}
$('guessForm').onsubmit=e=>{e.preventDefault();tryWord($('guess').value);};
$('clue').onclick=()=>{feedback=`${state.puzzle.target}: ${state.puzzle.clue}`;error=false;render();};
$('help').onclick=()=>$('how').showModal();$('closeHelp').onclick=()=>$('how').close();$('understood').onclick=()=>$('how').close();
$('sound').onclick=()=>{const enabled=toggleSound();$('sound').textContent=enabled?'Sound on':'Sound off';if(enabled)bleep('step');};
document.addEventListener('keydown',e=>{
 if($('how').open)return;
 if(e.target.matches('input')){if(e.key==='Escape'){e.target.blur();e.preventDefault();}return;}
 if(e.key.toLowerCase()==='h'){e.preventDefault();showHint();}
 if(e.key.toLowerCase()==='r'&&mode==='playing'){e.preventDefault();restart();}
 if(e.key==='?'){e.preventDefault();$('how').showModal();}
});
window.addEventListener('resize',()=>drawWeb($('web'),state,word=>{if(mode==='playing')tryWord(word);}));
window.__GAME__={name:'Meaning Ladder'};
Object.defineProperty(window,'__GAME_STATE__',{get:()=>state});
window.__EVENT_BUS__=document;window.__EVENTS__={submit:'submit'};
window.render_game_to_text=()=>JSON.stringify({coords:'origin:top-left x:right y:down',mode,seed,puzzle:index+1,start:state.puzzle.start,target:state.puzzle.target,current:state.trail.at(-1),trail:state.trail,steps:state.trail.length-1,par:state.par,hints:state.hints,stars:stars(state),score:state.won?roundScore():0,sessionScore});
window.advanceTime=ms=>new Promise(resolve=>setTimeout(resolve,ms));
render();stageShot(params.get('shot'),state,()=>start());
