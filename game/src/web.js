import {graph,shortestPath} from './rules.js';
// The map is a quiet, deterministic constellation. Unknown words remain question marks.
export function mapNodes(state,w,h){
 const path=shortestPath(state.puzzle.start,state.puzzle.target);
 const nodes=[],positions=new Map();
 const ys=[.52,.34,.62,.32,.60,.40,.57];
 path.forEach((word,i)=>{const n={word,x:58+i*(w-116)/Math.max(1,path.length-1),y:h*ys[i%ys.length]};nodes.push(n);positions.set(word,n);});
 const current=state.trail.at(-1);
 const required=[...state.trail,...(graph.get(current)||[])];
 for(const word of required){
  if(positions.has(word))continue;
  const i=nodes.length-path.length;
  const n={word,x:45+(i%7)*(w-90)/6,y:i%2?h*.79:h*.22};
  nodes.push(n);positions.set(word,n);
 }
 const sides=[];
 path.forEach((word,index)=>{
  for(const neighbour of graph.get(word))if(!positions.has(neighbour)&&!sides.some(n=>n.word===neighbour))sides.push({word:neighbour,parent:word,index});
 });
 sides.slice(0,Math.max(0,12-(nodes.length-path.length))).forEach((item,i)=>{
  const parent=positions.get(item.parent);const x=Math.max(38,Math.min(w-38,parent.x+(i%2?24:-19)));
  const n={word:item.word,x,y:i%2?h*.79:h*.20};
  // Keep branch nodes away from the labels in the header and legend.
  nodes.push(n);positions.set(item.word,n);
 });
 for(let pass=0;pass<28;pass++){
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
   const a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y;
   const knownA=state.trail.includes(a.word)||a.word===state.puzzle.target;
   const knownB=state.trail.includes(b.word)||b.word===state.puzzle.target;
   const need=(knownA?Math.max(35,a.word.length*4+15):20)+(knownB?Math.max(35,b.word.length*4+15):20)+9;
   const d=Math.hypot(dx,dy)||1;
   if(d<need){const move=(need-d)*.24;const ux=dx/d||1,uy=dy/d||.5;
    if(i>=path.length){a.x-=ux*move;a.y-=uy*move;}
    if(j>=path.length){b.x+=ux*move;b.y+=uy*move;}
   }
  }
  for(const n of nodes){n.x=Math.max(45,Math.min(w-45,n.x));n.y=Math.max(58,Math.min(h-45,n.y));}
 }
 return nodes;
}

export function drawWeb(canvas,state,onChoose){
 const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=window.devicePixelRatio||1;
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 const c=canvas.getContext('2d');c.scale(dpr,dpr);
 const nodes=mapNodes(state,w,h),positions=new Map(nodes.map(n=>[n.word,n]));
 for(let x=18;x<w;x+=26)for(let y=48;y<h-24;y+=26){c.fillStyle='#d9dfcf';c.fillRect(x,y,1,1);}
 const visited=new Set(state.trail),current=state.trail.at(-1);
 const connections=[];
 for(const n of nodes)for(const next of graph.get(n.word))if(positions.has(next)&&n.word<next)connections.push([n,positions.get(next)]);
 for(const [a,b] of connections){
  const ai=state.trail.indexOf(a.word),bi=state.trail.indexOf(b.word),lit=ai>=0&&bi>=0&&Math.abs(ai-bi)===1;
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=lit?'#5e7d45':'#cbd3bd';c.lineWidth=lit?3:1.2;c.setLineDash(lit?[]:[3,5]);c.stroke();
 }
 c.setLineDash([]);
 for(const n of nodes){
  const isCurrent=n.word===current,isTarget=n.word===state.puzzle.target,known=visited.has(n.word)||isTarget||state.revealed.includes(n.word);
  const text=known?n.word:'?';c.font=`${isCurrent?'700':'500'} ${known?15:16}px Arial`;
  const rx=known?Math.max(31,c.measureText(text).width/2+16):15,ry=known?21:15;
  n.rx=rx;n.ry=ry;
  if(isTarget||isCurrent){c.beginPath();c.ellipse(n.x,n.y,rx+9,ry+9,0,0,Math.PI*2);c.fillStyle=isTarget?'#d9765012':'#7c9a4520';c.fill();c.strokeStyle=isTarget?'#d9765040':'#8da66b55';c.lineWidth=1;c.stroke();}
  c.beginPath();c.ellipse(n.x,n.y,rx,ry,0,0,Math.PI*2);c.fillStyle=isCurrent?'#355d47':isTarget?'#fcf0dc':visited.has(n.word)?'#dceaba':'#f8faf0';c.fill();c.strokeStyle=isCurrent?'#355d47':isTarget?'#d29b71':visited.has(n.word)?'#9ab676':'#bbc7a9';c.lineWidth=1;c.stroke();
  c.fillStyle=isCurrent?'#fff':isTarget?'#a95936':known?'#425c35':'#97a486';c.textAlign='center';c.textBaseline='middle';c.fillText(text,n.x,n.y+1);
  if(isCurrent){c.font='700 8px Arial';c.fillStyle='#3c633e';c.fillText('YOU ARE HERE',n.x,n.y+ry+18);}
 }
 canvas.onclick=event=>{
  const box=canvas.getBoundingClientRect(),x=event.clientX-box.left,y=event.clientY-box.top;
  const node=nodes.find(n=>((x-n.x)/n.rx)**2+((y-n.y)/n.ry)**2<=1);
  if(node)onChoose(node.word);
 };
 canvas.onmousemove=event=>{
  const box=canvas.getBoundingClientRect(),x=event.clientX-box.left,y=event.clientY-box.top;
  const node=nodes.find(n=>((x-n.x)/n.rx)**2+((y-n.y)/n.ry)**2<=1);
  canvas.style.cursor=node?'pointer':'default';canvas.title=node?(graph.get(current).includes(node.word)?'Click to try this neighbouring word':visited.has(node.word)?'Already in your ladder':'Find a synonym bridge to reach this word'):'';
 };
}
