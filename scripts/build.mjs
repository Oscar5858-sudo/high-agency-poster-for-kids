import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { chromium } from 'playwright';

const root=process.cwd();
const out=path.join(root,'dist');
const exportsDir=path.join(out,'exports');
const posterHtml=path.join(root,'poster','poster.html');
await fs.rm(out,{recursive:true,force:true});
await fs.mkdir(exportsDir,{recursive:true});

const browser=await chromium.launch({headless:true});
const context=await browser.newContext({viewport:{width:1800,height:2400},deviceScaleFactor:3});
const page=await context.newPage();
await page.goto(pathToFileURL(posterHtml).href,{waitUntil:'networkidle'});
await page.evaluate(()=>document.fonts.ready);
const overflow=await page.evaluate(()=>[...document.querySelectorAll('[data-overflow-check]')].flatMap((el,i)=>{
  const bad=[];
  if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1) bad.push({i,tag:el.tagName,cls:el.className,scroll:[el.scrollWidth,el.scrollHeight],client:[el.clientWidth,el.clientHeight]});
  for(const child of el.querySelectorAll('*')){const s=getComputedStyle(child);if(s.display==='none')continue;const r=child.getBoundingClientRect(),p=el.getBoundingClientRect();if(r.right>p.right+2||r.bottom>p.bottom+2||r.left<p.left-2||r.top<p.top-2){if(!child.closest('.art')&&!child.classList.contains('num'))bad.push({i,child:child.className||child.tagName,bounds:[r.left,r.top,r.right,r.bottom],parent:[p.left,p.top,p.right,p.bottom]});}}
  return bad;
}));
if(overflow.length){await fs.writeFile(path.join(root,'overflow-report.json'),JSON.stringify(overflow,null,2));throw new Error(`Poster overflow check failed: ${JSON.stringify(overflow.slice(0,5))}`)}
const poster=page.locator('#poster');
const pngPath=path.join(exportsDir,'press-it-high-agency-poster-5400x7200.png');
await poster.screenshot({path:pngPath,type:'png',animations:'disabled'});
await sharp(pngPath).withMetadata({density:300}).png({compressionLevel:9,adaptiveFiltering:true}).toFile(path.join(exportsDir,'poster-final.png'));
await fs.rename(path.join(exportsDir,'poster-final.png'),pngPath);

const pngData=await fs.readFile(pngPath);
const dataUrl=`data:image/png;base64,${pngData.toString('base64')}`;
async function printPdf(output,width,height,bleed=false){
 const p=await browser.newPage({viewport:{width:1800,height:2400}});
 const pad=bleed?'0.125in':'0';
 await p.setContent(`<!doctype html><style>@page{size:${width} ${height};margin:0}*{box-sizing:border-box}html,body{margin:0;background:#FAF3E3;width:${width};height:${height}}body{padding:${pad}}img{display:block;width:18in;height:24in}</style><img src="${dataUrl}">`,{waitUntil:'load'});
 await p.pdf({path:output,width,height,printBackground:true,preferCSSPageSize:true,margin:{top:'0',right:'0',bottom:'0',left:'0'}});await p.close();
}
await printPdf(path.join(exportsDir,'press-it-high-agency-poster-18x24.pdf'),'18in','24in');
await printPdf(path.join(exportsDir,'press-it-high-agency-poster-18x24-bleed.pdf'),'18.25in','24.25in',true);
await sharp(pngPath).resize(1080,1440).webp({quality:90,effort:6}).toFile(path.join(exportsDir,'poster-preview.webp'));
await sharp(pngPath).resize(900,1200).png({compressionLevel:9}).toFile(path.join(exportsDir,'poster-preview.png'));

const og=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
await og.setContent(`<!doctype html><style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;background:#14213D;color:#FFFDF7;font-family:Arial,sans-serif;display:grid;grid-template-columns:490px 1fr;align-items:center;padding:42px 64px;gap:58px}.card{height:546px;width:410px;background:#FFFDF7;border:5px solid #F6C343;border-radius:18px;padding:10px;box-shadow:15px 15px 0 #2B4C9B}.card img{width:100%;height:100%;object-fit:contain}.tag{color:#F6C343;font-size:24px;font-weight:800;letter-spacing:2px}.title{font-size:67px;line-height:1.02;font-weight:900;margin:25px 0}.sub{font-size:32px;color:#F6C343;font-weight:800}.credit{font-size:21px;margin-top:42px;opacity:.84;line-height:1.4}</style><div class="card"><img src="${dataUrl}"></div><div><div class="tag">FREE 18×24 PRINTABLE</div><div class="title">High Agency<br>Poster for Kids</div><div class="sub">Press it. See what happens.</div><div class="credit">Made for the poidh bounty<br>Inspired by George Mack · highagency.com</div></div>`,{waitUntil:'load'});
await og.screenshot({path:path.join(exportsDir,'og.png')});await og.close();
await browser.close();
await fs.cp(path.join(root,'site'),out,{recursive:true});
await fs.copyFile(posterHtml,path.join(exportsDir,'poster.html'));
await fs.copyFile(path.join(root,'poster.svg'),path.join(exportsDir,'poster-legacy.svg'));
await fs.copyFile(path.join(root,'LICENSE'),path.join(out,'LICENSE.txt'));
console.log('Built HTML/CSS poster with inline SVG art; no overflow detected.');
console.log('PNG 5400×7200 @ 300 DPI; PDFs 18×24 and 18.25×24.25; OG 1200×630.');