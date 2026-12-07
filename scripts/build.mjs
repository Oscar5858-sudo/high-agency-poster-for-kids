import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';
import sharp from 'sharp';

const root=process.cwd();
const out=path.join(root,'dist');
const exportsDir=path.join(out,'exports');
await fs.rm(out,{recursive:true,force:true});
await fs.mkdir(exportsDir,{recursive:true});

const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer(async(req,res)=>{try{const clean=decodeURIComponent((req.url||'/').split('?')[0]);const rel=clean==='/'?'poster.html':clean.replace(/^\//,'');const file=path.join(root,rel);if(!file.startsWith(root))throw new Error('bad path');const data=await fs.readFile(file);res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(data)}catch{res.writeHead(404);res.end('not found')}});
await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve));

const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1800,height:2400},deviceScaleFactor:3});
const page=await context.newPage();
await page.goto('http://127.0.0.1:4173/poster.html',{waitUntil:'networkidle'});
await page.evaluate(()=>document.fonts.ready);

const layout=await page.evaluate(()=>{
 const failures=[];
 const tolerance=2;
 for(const el of document.querySelectorAll('[data-overflow]')){
  if(el.scrollWidth>el.clientWidth+tolerance||el.scrollHeight>el.clientHeight+tolerance){failures.push(`${el.className||el.tagName}: ${el.scrollWidth}x${el.scrollHeight} > ${el.clientWidth}x${el.clientHeight}`)}
 }
 const poster=document.querySelector('#poster').getBoundingClientRect();
 if(Math.round(poster.width)!==1800||Math.round(poster.height)!==2400)failures.push(`poster is ${poster.width}x${poster.height}`);
 const button=document.querySelector('.button-wrap').getBoundingClientRect();
 for(const card of document.querySelectorAll('.card')){const r=card.getBoundingClientRect();const overlaps=!(button.right<=r.left||button.left>=r.right||button.bottom<=r.top||button.top>=r.bottom);if(overlaps)failures.push('NOW button overlaps a card')}
 for(const card of document.querySelectorAll('.card')){const r=card.getBoundingClientRect();for(const sel of ['.illustration','.card-title','.copy']){const c=card.querySelector(sel)?.getBoundingClientRect();if(c&&(c.left<r.left+18||c.right>r.right-18||c.top<r.top+10||c.bottom>r.bottom-12))failures.push(`${sel} touches card border`)}}
 return failures;
});
if(layout.length)throw new Error(`Layout verification failed:\n${layout.join('\n')}`);

const rawPng=path.join(exportsDir,'poster-raw.png');
await page.screenshot({path:rawPng,clip:{x:0,y:0,width:1800,height:2400},animations:'disabled'});
const pngPath=path.join(exportsDir,'press-it-high-agency-poster-5400x7200.png');
await sharp(rawPng).withMetadata({density:300}).png({compressionLevel:9,adaptiveFiltering:true}).toFile(pngPath);
await fs.rm(rawPng);
await sharp(pngPath).resize({width:1080}).webp({quality:90,effort:6}).toFile(path.join(exportsDir,'poster-preview.webp'));
await sharp(pngPath).resize({width:900}).png({compressionLevel:9}).toFile(path.join(exportsDir,'poster-preview.png'));

await page.emulateMedia({media:'print'});
await page.pdf({path:path.join(exportsDir,'press-it-high-agency-poster-18x24.pdf'),width:'18in',height:'24in',printBackground:true,margin:{top:0,right:0,bottom:0,left:0}});
await page.evaluate(()=>document.body.classList.add('bleed'));
await page.pdf({path:path.join(exportsDir,'press-it-high-agency-poster-18x24-bleed.pdf'),width:'18.25in',height:'24.25in',printBackground:true,margin:{top:0,right:0,bottom:0,left:0}});

const ogBase=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#14213D"/><circle cx="1100" cy="40" r="210" fill="#2B4C9B" opacity=".45"/><circle cx="1060" cy="650" r="250" fill="#F25C42" opacity=".18"/><path d="M600 75h500M600 555h500" stroke="#F6C343" stroke-width="6" stroke-dasharray="4 18"/><text x="600" y="150" fill="#F6C343" font-family="Arial" font-size="26" font-weight="700">FREE 18×24 PRINTABLE</text><text x="600" y="250" fill="#FFFDF7" font-family="Arial" font-size="76" font-weight="800">High Agency</text><text x="600" y="330" fill="#FFFDF7" font-family="Arial" font-size="76" font-weight="800">Poster for Kids</text><text x="600" y="405" fill="#F6C343" font-family="Arial" font-size="35" font-weight="700">Press it. See what happens.</text><text x="600" y="475" fill="#FFFDF7" font-family="Arial" font-size="27" font-weight="700">Made for the poidh bounty</text><text x="600" y="520" fill="#FFFDF7" opacity=".78" font-family="Arial" font-size="22">Inspired by George Mack · highagency.com</text></svg>`);
const posterCard=await sharp(pngPath).resize(380,507).extend({top:8,bottom:8,left:8,right:8,background:'#FFFDF7'}).png().toBuffer();
await sharp(ogBase).composite([{input:posterCard,left:115,top:55}]).png({compressionLevel:9}).toFile(path.join(exportsDir,'og.png'));

await browser.close();server.close();
await fs.cp(path.join(root,'site'),out,{recursive:true});
await fs.copyFile(path.join(root,'poster.html'),path.join(exportsDir,'poster.html'));
await fs.copyFile(path.join(root,'poster.svg'),path.join(exportsDir,'poster-legacy.svg'));
await fs.copyFile(path.join(root,'LICENSE'),path.join(out,'LICENSE.txt'));
console.log('Built and verified HTML/CSS poster: PNG 5400x7200 @ 300 DPI, print PDFs, previews and OG image.');
