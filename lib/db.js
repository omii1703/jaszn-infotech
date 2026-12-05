// JSON-file storage (needs a writable disk: VPS/Docker). Swap for a DB on serverless hosts.
import fs from 'fs/promises';import path from 'path';
const f=n=>path.join(process.cwd(),'data',n+'.json');
const def={leads:[],stats:{boxes:10000000,accuracy:99,clients:25,countries:6}};
export async function read(n){try{return JSON.parse(await fs.readFile(f(n),'utf8'))}catch{return def[n]}}
export async function write(n,d){await fs.mkdir(path.dirname(f(n)),{recursive:true});await fs.writeFile(f(n),JSON.stringify(d,null,1))}
