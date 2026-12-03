// Original, hand-authored word web. Each row connects only its two named words.
// The third field records the shared sense, including changes of sense at bridges.
const rows = `bright|clever|quick to understand
clever|crafty|skilled at getting your way
crafty|cunning|skilled at tricking others
cunning|sly|secretly clever
sly|sneaky|secretive and deceitful
bright|smart|intelligent
smart|intelligent|quick to learn
intelligent|brainy|very intelligent
bright|shining|giving off light
shining|glowing|giving off light
glowing|radiant|shining warmly
radiant|luminous|full of light
bright|vivid|strong in colour
vivid|intense|strong and striking
intense|fierce|very strong
fierce|furious|violently angry
furious|angry|full of anger
angry|mad|feeling anger
mad|crazy|mentally unbalanced
crazy|wild|uncontrolled
wild|untamed|not domesticated
untamed|feral|living without domestication
fierce|savage|violently aggressive
savage|brutal|cruelly violent
brutal|cruel|causing pain without pity
cruel|unkind|hurtful to others
calm|still|without movement
still|quiet|without noise or disturbance
quiet|soft|low in volume
soft|gentle|mild in force
gentle|kind|tender toward others
kind|nice|pleasant toward others
nice|fine|of good quality
fine|delicate|thin and subtle
delicate|fragile|easily broken
fragile|frail|easily damaged
frail|weak|lacking strength
weak|faint|barely perceptible
faint|dim|not bright
dim|dull|lacking brightness
dull|boring|not interesting
boring|tedious|tiringly uninteresting
tedious|tiresome|wearisome
calm|peaceful|free of disturbance
peaceful|tranquil|free of disturbance
quiet|silent|making no sound
silent|mute|not speaking
soft|tender|yielding to touch
tender|sore|painful to touch
sore|painful|causing discomfort
weak|feeble|lacking strength
fast|firm|securely fixed
firm|solid|hard and unyielding
solid|sound|reliable and well made
sound|healthy|in good condition
healthy|well|in good health
well|fine|in good health
fast|quick|moving at speed
quick|swift|moving at speed
swift|rapid|happening quickly
rapid|speedy|fast
firm|steady|secure and stable
steady|stable|not likely to change
stable|secure|safe from failure
secure|safe|free from danger
safe|protected|kept from harm
solid|hard|not soft
hard|difficult|requiring effort
difficult|tough|hard to do
tough|strong|able to withstand force
strong|powerful|having great force
powerful|mighty|having great strength
hard|harsh|severe
harsh|severe|strict and uncompromising
severe|strict|demanding obedience
light|bright|well illuminated
light|slight|small in amount
slight|small|little in size
small|little|not large
little|tiny|very small
tiny|minute|extremely small
minute|detailed|very thorough
detailed|thorough|covering small particulars
thorough|complete|leaving nothing out
complete|whole|having every part
whole|entire|having every part
complete|finished|brought to an end
finished|done|brought to an end
light|pale|not deep in colour
pale|faint|barely visible
right|correct|free from error
correct|accurate|free from mistakes
accurate|precise|exact
precise|exact|completely accurate
right|fair|morally proper
fair|just|treating people equally
just|honest|upright and fair
honest|sincere|genuine in expression
sincere|earnest|serious in intention
earnest|serious|not joking
serious|grave|important and worrying
grave|solemn|deeply serious
solemn|somber|serious and sad
somber|gloomy|dark or sad
gloomy|dark|lacking light
dark|dim|poorly lit
gloomy|bleak|without hope
bleak|hopeless|offering no prospect
hopeless|desperate|without hope
desperate|frantic|driven by extreme worry
frantic|wild|uncontrolled
fair|pretty|pleasing to look at
pretty|beautiful|pleasing to look at
beautiful|lovely|very pleasing
lovely|delightful|giving pleasure
delightful|pleasant|giving pleasure
pleasant|agreeable|pleasing
agreeable|willing|ready to consent
willing|ready|prepared to act
ready|prepared|set to act
open|unlocked|not locked
open|frank|speaking freely
frank|candid|speaking honestly
candid|honest|truthful
open|clear|unobstructed
clear|plain|easy to understand
plain|simple|not elaborate
simple|easy|requiring little effort
easy|relaxed|free from tension
relaxed|calm|free from agitation
plain|ordinary|not special
ordinary|common|usual
common|usual|occurring often
usual|normal|as expected
normal|regular|usual
regular|steady|consistent
rich|wealthy|having much money
wealthy|affluent|having much money
rich|deep|intense in colour
deep|profound|very great or thoughtful
profound|wise|showing understanding
wise|sensible|showing good judgment
sensible|reasonable|guided by good judgment
reasonable|fair|just and acceptable
rich|lavish|luxuriously abundant
lavish|generous|giving abundantly
generous|giving|ready to give
giving|kind|considerate
large|big|great in size
big|great|large in extent
great|excellent|very good
excellent|superb|very good
superb|splendid|excellent
splendid|magnificent|impressively beautiful
large|huge|very big
huge|enormous|very big
enormous|immense|very large
immense|vast|very large
cold|chilly|uncomfortably cool
chilly|cool|fairly cold
cool|calm|unagitated
cold|distant|emotionally unfriendly
distant|remote|far away
remote|far|a long way off
far|distant|a long way off
close|near|not far away
close|shut|move into a closed position
shut|seal|close tightly
close|intimate|personally familiar
intimate|familiar|well known personally
familiar|known|recognized
known|recognized|identified
quick|sharp|mentally alert
sharp|keen|having a cutting edge
keen|eager|strongly interested
eager|enthusiastic|very interested
enthusiastic|excited|very eager
excited|thrilled|very pleased
thrilled|delighted|very pleased
delighted|happy|feeling pleasure
happy|glad|feeling pleasure
glad|pleased|feeling satisfaction
pleased|content|satisfied
content|satisfied|having enough
sharp|pointed|having a sharp tip
pointed|direct|clearly expressed
direct|straight|without deviation
straight|honest|truthful
new|fresh|recently made
fresh|novel|not seen before
novel|original|new and inventive
original|inventive|showing new ideas
inventive|creative|able to make new things
creative|imaginative|full of new ideas
old|ancient|very old
old|aged|having lived many years
aged|elderly|old in years
ancient|antique|from long ago
antique|old|from an earlier time
bold|brave|ready to face danger
brave|courageous|ready to face danger
bold|daring|willing to take risks
daring|adventurous|willing to take risks
bold|striking|strongly noticeable
striking|remarkable|worthy of notice
remarkable|extraordinary|very unusual
extraordinary|unusual|not ordinary
unusual|rare|not common
rare|scarce|not abundant
scarce|scant|barely enough
scant|meager|small in amount
meager|poor|inadequate
poor|needy|lacking money
needy|destitute|lacking basic necessities`;
export const edges = rows.split('\n').map(row=>row.split('|'));
export const graph = new Map();
export const senses = new Map();
for(const [a,b,sense] of edges){
 for(const [x,y] of [[a,b],[b,a]]){if(!graph.has(x))graph.set(x,[]);if(!graph.get(x).includes(y))graph.get(x).push(y);senses.set(x+'|'+y,sense);}
}
export const puzzles = [
 ['bright','sneaky','medium','Secretive and dishonest.'],
 ['calm','kind','easy','Caring about how others feel.'],
 ['fast','healthy','easy','In good physical condition.'],
 ['light','tiny','easy','Very small.'],
 ['right','earnest','medium','Serious and sincere in intention.'],
 ['open','easy','easy','Requiring little effort.'],
 ['rich','sensible','medium','Showing good judgment.'],
 ['large','superb','medium','Of excellent quality.'],
 ['chilly','remote','easy','Far away from other places.'],
 ['happy','keen','hard','Eager, or having a sharp edge.'],
 ['new','imaginative','hard','Full of creative ideas.'],
 ['bold','scarce','hard','Not available in large amounts.'],
 ['soft','fragile','hard','Easily damaged or broken.'],
 ['minute','done','medium','Finished; brought to an end.'],
 ['clever','furious','hard','Extremely angry.'],
 ['common','secure','hard','Safe and firmly fixed.']
].map(([start,target,tier,clue])=>({start,target,tier,clue}));
