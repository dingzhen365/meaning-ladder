import {shortestPath} from './rules.js';
// Scene moves go through the visible form, exactly as typed guesses do.
export function stageShot(name,state,start){
 if(!['play','near','finish'].includes(name))return;
 start();
 const path=shortestPath(state.puzzle.start,state.puzzle.target);
 const count=name==='play'?2:name==='near'?path.length-2:path.length-1;
 for(const word of path.slice(1,count+1)){
  document.querySelector('#guess').value=word;
  document.querySelector('#guessForm').requestSubmit();
 }
 document.activeElement?.blur();
}
