import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../game/',import.meta.url));
export function serve(port=8080){
 const server=createServer(async(req,res)=>{
  try{
   const path=decodeURIComponent(req.url.split('?')[0]);
   const file=resolve(root,'.'+(path.endsWith('/')?path+'index.html':path));
   if(!file.startsWith(root.endsWith(sep)?root:root+sep)){res.writeHead(403).end();return;}
   const content=await readFile(file);
   res.writeHead(200,{'Content-Type':({'.html':'text/html','.css':'text/css','.js':'text/javascript'})[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(content);
  }catch{res.writeHead(404).end('Missing file');}
 });
 return new Promise((yes,no)=>{server.once('error',no);server.listen(port,'127.0.0.1',()=>yes(server));});
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const server=await serve(Number(process.env.PORT)||8080);console.log(`Meaning Ladder: http://127.0.0.1:${server.address().port}`);}
