import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';

const root = resolve(import.meta.dirname, 'public');
const mime = {'.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.json':'application/json',
  '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.woff':'font/woff', '.csv':'text/csv', '.txt':'text/plain'};

export function requireInput(condition, message, status=400) {
  if (!condition) throw Object.assign(new Error(message), {status});
}
async function readBody(req, limit) {
  requireInput(req.headers['content-type']?.split(';')[0]==='application/json','Send JSON.',415);
  requireInput(!req.headers['sec-fetch-site'] || ['same-origin','none'].includes(req.headers['sec-fetch-site']), 'Cross-site request denied.',403);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    requireInput(size <= limit, 'Request too large.',413);
    chunks.push(chunk);
  }
  let body;
  try {body=JSON.parse(Buffer.concat(chunks).toString());} catch {requireInput(false,'Invalid JSON.');}
  requireInput(body && typeof body==='object' && !Array.isArray(body),'Expecting a JSON object.');
  return body;
}

export function serve(route, defaultPort, limit=16384) {
  const server=createServer(async (req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    res.setHeader('Cache-Control','no-store');
    function send(status, obj) {
      res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(obj));
    }
    try {
      const url=new URL(req.url,'http://localhost');
      const path=url.pathname;
      if (path==='/health') return send(200, {status:'ok'});
      if (path.startsWith('/api/')) {
        const body=req.method==='POST' ? await readBody(req,limit) : {};
        const result=await route({method:req.method, path, query:url.searchParams, body, req, res});
        if (res.writableEnded) return;
        requireInput(result!==undefined,'Unknown endpoint.',404);
        return send(200,result);
      }
      requireInput(['GET','HEAD'].includes(req.method),'Method not allowed.',405);
      const file=resolve(root,'.'+(path==='/'?'/index.html':path));
      const type=mime[extname(file)];
      requireInput(file.startsWith(root+sep) && type,'File not found.',404);
      const bytes=await readFile(file);
      res.writeHead(200, {'Content-Type':type, 'Content-Length':bytes.length});
      res.end(bytes);
    } catch(err) {
      if (res.writableEnded) return;
      if (err.code==='ENOENT') return send(404,{error:'File not found.'});
      if (!err.status) console.error(err.code || err.name);
      send(err.status || 500,{error:err.status ? err.message : 'Server error. Check your terminal.'});
    }
  });
  const port=Number(process.env.PORT || defaultPort);
  server.listen(port, process.env.HOST || '127.0.0.1',() => console.log('Open http://127.0.0.1:'+server.address().port));
  return server;
}
