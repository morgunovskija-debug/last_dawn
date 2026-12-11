// Each browser suite gets an isolated, quiet local server and an available port.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
exports.startServer = async () => {
 const root=path.resolve(__dirname,'../..');
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.png':'image/png','.ttf':'font/ttf','.json':'application/json'};
 const server=http.createServer(async(req,res)=>{
  try {
   const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   if(pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
   const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
   if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
   const bytes=await fs.readFile(file);
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream',
    'Content-Length':bytes.length,'Cache-Control':'no-store'});
   res.end(bytes);
  } catch {res.writeHead(404);res.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 return {url:`http://127.0.0.1:${server.address().port}`,
  close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();})};
};
