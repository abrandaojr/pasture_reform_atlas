'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const root=__dirname,origin='https://atlas.test/';
const pages=['sobre.html','Atlas.html','municipio.html','ranking.html','cadeia.html','policy-briefs.html','fontes.html'];
function localFile(url){
 assert.equal(url.origin,new URL(origin).origin,'A published local asset must stay on the site origin');
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
 assert(file.startsWith(root+path.sep),'A published asset must stay inside the site');
 assert(fs.existsSync(file)&&fs.statSync(file).isFile(),`Missing published asset: ${url.pathname}`);
 return file;
}
function readPlan(source){
 const at=source.indexOf('const plan=');if(at<0)return null;
 const begin=at+'const plan='.length;let depth=0,quoted=false,escaped=false;
 for(let i=begin;i<source.length;i++){
  const c=source[i];
  if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
  if(c==='"')quoted=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0)return JSON.parse(source.slice(begin,i+1));
 }
 throw Error('Unterminated published runtime plan');
}
const checked=new Set(),compressed=new Set();
function checkScript(url){
 if(url.origin!==new URL(origin).origin)return;
 const file=localFile(url);if(checked.has(file))return;checked.add(file);
 const source=fs.readFileSync(file,'utf8');new vm.Script(source,{filename:file});
 const plan=readPlan(source);
 if(plan)walkPlan(plan);
}
function walkPlan(value){
 if(!value||typeof value!=='object')return;
 if(typeof value.path==='string'&&value.path.endsWith('.js')){
  checkScript(new URL(value.path,origin));
  if(value.gzip){
   const raw=localFile(new URL(value.path,origin)),packed=localFile(new URL(value.gzip,origin));
   assert.deepEqual(zlib.gunzipSync(fs.readFileSync(packed)),fs.readFileSync(raw),`Compressed runtime differs from its source: ${value.path}`);compressed.add(packed);
  }
 }
 for(const child of Object.values(value))if(child&&typeof child==='object')walkPlan(child);
}
function checkHtml(name,requireShell){
 const url=new URL(name,origin),file=localFile(url),html=fs.readFileSync(file,'utf8');
 const base=html.match(/<base\b[^>]*href=["']([^"']+)["']/i);
 const assetBase=base?new URL(base[1],url):url;
 if(requireShell)for(const id of ['summary','complete','place-search','bottom-nav'])assert(html.includes(`id="${id}"`),`Published shell ${name} is missing ${id}`);
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  const attrs=match[1],src=attrs.match(/\bsrc=["']([^"']+)["']/i),type=attrs.match(/\btype=["']([^"']+)["']/i);
  if(type&&!['text/javascript','application/javascript'].includes(type[1].toLowerCase()))continue;
  if(src)checkScript(new URL(src[1],assetBase));else new vm.Script(match[2],{filename:name+' (inline)'});
 }
}
const landing=fs.readFileSync(path.join(root,'index.html'),'utf8');
const redirect=landing.match(/http-equiv=["']refresh["'][^>]*content=["'][^"']*url=([^"';\s>]+)/i);
assert(redirect,'The landing page must retain its published redirect');
assert.equal(new URL(redirect[1],origin).pathname,'/sobre.html','The landing page must open the About page');
localFile(new URL(redirect[1],origin));
for(const page of pages){checkHtml(page,true);checkHtml('assets/complete_pages/'+page,false);}
assert(checked.size>0&&compressed.size>0,'Published pages must load their runtime bundles');
assert.throws(()=>localFile(new URL('missing-publication-check.js',origin)),/Missing published asset/);
assert.throws(()=>readPlan('const plan={"core":['),/Unterminated/);
console.log(`PASS: landing redirect, ${pages.length} public shells and detailed pages, ${checked.size} reachable local scripts, ${compressed.size} matching compressed bundles.`);
