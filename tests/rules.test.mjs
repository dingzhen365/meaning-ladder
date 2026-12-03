import {test} from 'node:test';
import assert from 'node:assert/strict';
const core = await import('../game/src/rules.js').catch(()=>({}));
test('a ladder follows meanings and refuses unknown, unrelated and repeated words',()=>{
 assert.equal(typeof core.newRound,'function','round rules must exist');
 const s=core.newRound({start:'bright',target:'sneaky'});
 assert.match(core.submit(s,'banana').message,/word web/);
 assert.match(core.submit(s,'calm').message,/synonym of bright/);
 assert.equal(core.submit(s,' CLEVER ').ok,true);
 assert.match(core.submit(s,'bright').message,/already used/);
 for(const word of ['crafty','cunning','sly','sneaky']) assert.equal(core.submit(s,word).ok,true);
 assert.equal(s.won,true); assert.equal(core.stars(s),3);
});
test('BFS finds shortest paths; every authored puzzle has a 3–6 step solution',()=>{
 assert.equal(typeof core.shortestPath,'function','BFS must exist');
 assert.ok(core.graph.size>=120);
 assert.ok(core.puzzles.length>=12);
 for(const p of core.puzzles){const path=core.shortestPath(p.start,p.target);assert.ok(path.length>=4&&path.length<=7,JSON.stringify({p,path}));}
 assert.equal(core.shortestPath('bright','sneaky').length,6);
});
test('hints cost stars, stop at three, and never move the player',()=>{
 assert.equal(typeof core.hint,'function','hints must exist');
 const s=core.newRound({start:'bright',target:'sneaky'});
 for(let i=0;i<3;i++)assert.ok(core.hint(s));
 assert.equal(core.hint(s),null);assert.equal(s.trail.length,1);assert.equal(core.stars(s),0);
});
test('a seed repeats the sequence and each cycle contains all puzzles',()=>{
 assert.equal(typeof core.sequence,'function','seeded sequence must exist');
 assert.deepEqual(core.sequence(1),core.sequence(1));
 assert.equal(new Set(core.sequence(1).map(p=>p.start+':'+p.target)).size,core.puzzles.length);
 assert.notDeepEqual(core.sequence(1),core.sequence(2));
});
test('every authored ladder can actually be completed through submit',()=>{
 for(const p of core.puzzles){
  const s=core.newRound(p),path=core.shortestPath(p.start,p.target);
  for(const word of path.slice(1))assert.equal(core.submit(s,word).ok,true,`${p.start} → ${word}`);
  assert.equal(s.won,true);assert.equal(core.stars(s),3);
  assert.equal(core.submit(s,'bright').ok,false,'a completed ladder is closed');
 }
});
test('a valid detour earns two stars at par + 1, then one beyond that',()=>{
 const detour=core.newRound({start:'clever',target:'furious'});
 for(const word of ['bright','light','pale','faint','dim','dark','gloomy','bleak','hopeless','desperate','frantic','wild','crazy','mad','angry','furious'])assert.equal(core.submit(detour,word).ok,true);
 assert.equal(detour.won,true);assert.equal(core.stars(detour),1);
 const s=core.newRound({start:'chilly',target:'remote'});
 for(const word of ['cold','distant','far','remote'])assert.equal(core.submit(s,word).ok,true);
 assert.equal(s.won,true);assert.equal(core.stars(s),2);
});
test('word map keeps detours and every available next step visible',async()=>{
 const view=await import('../game/src/web.js');
 assert.equal(typeof view.mapNodes,'function','map must include detours instead of only the solution');
 const s=core.newRound({start:'bright',target:'sneaky'});
 for(const w of ['smart','intelligent'])core.submit(s,w);
 const nodes=view.mapNodes(s,750,254).map(n=>n.word);
 for(const word of [...s.trail,...core.graph.get('intelligent'),'sneaky'])assert.ok(nodes.includes(word),word+' must be on the map');
});
