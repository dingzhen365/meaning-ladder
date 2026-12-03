let context;let enabled=false;
export function toggleSound(){enabled=!enabled;return enabled;}
export function bleep(kind){
 if(!enabled)return;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  if(context.state==='suspended')context.resume().catch(()=>{});
  const now=context.currentTime,notes=kind==='win'?[440,554,659]:kind==='error'?[150]:[440,587];
  notes.forEach((freq,i)=>{const osc=context.createOscillator(),gain=context.createGain(),at=now+i*.075;osc.type='sine';osc.frequency.setValueAtTime(freq,at);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.045,at+.01);gain.gain.exponentialRampToValueAtTime(.0001,at+.14);osc.connect(gain);gain.connect(context.destination);osc.start(at);osc.stop(at+.15);});
 }catch{/* A silent browser still plays the whole game. */}
}
