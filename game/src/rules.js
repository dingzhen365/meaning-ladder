import {graph,puzzles,senses} from './words.js';
export {graph,puzzles,senses};
export function shortestPath(start,target,excluded=[]){
 const seen=new Set(excluded);seen.delete(start);seen.add(start);
 const queue=[[start]];
 for(let i=0;i<queue.length;i++){
  const path=queue[i],last=path.at(-1);if(last===target)return path;
  for(const next of graph.get(last)||[])if(!seen.has(next)){seen.add(next);queue.push([...path,next]);}
 }return [];
}
export function newRound(puzzle){return {puzzle,trail:[puzzle.start],par:shortestPath(puzzle.start,puzzle.target).length-1,hints:0,revealed:[],won:false};}
export function stars(s){return Math.max(0,(s.trail.length-1<=s.par?3:s.trail.length-1===s.par+1?2:1)-s.hints);}
export function submit(s,raw){
 const word=raw.trim().toLowerCase(),current=s.trail.at(-1);
 if(s.won)return {ok:false,message:'Ladder complete. Choose Next puzzle.'};
 if(s.trail.includes(word))return {ok:false,message:`“${word}” is already used in this ladder.`};
 if(!graph.has(word))return {ok:false,message:`“${word||'…'}” is not in this word web. Try a word chip.`};
 if(!graph.get(current).includes(word))return {ok:false,message:`“${word}” is not a synonym of ${current} in this word web.`};
 s.trail.push(word);s.won=word===s.puzzle.target;
 return {ok:true,message:`${word} means ${current} · ${senses.get(current+'|'+word)}`};
}
export function hint(s){
 if(s.hints===3||s.won)return null;
 const path=shortestPath(s.trail.at(-1),s.puzzle.target,s.trail.slice(0,-1));
 if(!path[1])return null;
 s.hints++;s.revealed.push(path[1]);return path[1];
}
export function sequence(seed){
 let value=seed>>>0;
 const random=()=>{value+=0x6D2B79F5;let x=value;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return ((x^x>>>14)>>>0)/4294967296;};
 const list=[...puzzles];
 for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}
 // Seed one opens with our introductory sense-shift; the rest still shuffle.
 if(seed===1){const i=list.findIndex(p=>p.start==='bright');[list[0],list[i]]=[list[i],list[0]];}
 return list;
}
