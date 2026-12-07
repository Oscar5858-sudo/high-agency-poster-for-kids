import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root=process.cwd();
const required=['dist/index.html','dist/exports/poster.html','dist/exports/poster-legacy.svg','dist/exports/press-it-high-agency-poster-5400x7200.png','dist/exports/press-it-high-agency-poster-18x24.pdf','dist/exports/press-it-high-agency-poster-18x24-bleed.pdf','dist/exports/og.png','dist/exports/poster-preview.webp'];
for(const file of required)await fs.access(path.join(root,file));
const png=await sharp(path.join(root,required[3])).metadata();
if(png.width!==5400||png.height!==7200)throw new Error(`Poster PNG is ${png.width}x${png.height}`);
if(png.density!==300)throw new Error(`Poster density is ${png.density}, expected 300`);
const og=await sharp(path.join(root,required[6])).metadata();
if(og.width!==1200||og.height!==630)throw new Error(`OG is ${og.width}x${og.height}`);
const poster=await fs.readFile(path.join(root,required[1]),'utf8');
for(const needle of ['Think clear.','Make it happen.','Stuck? Build a way.','No adults. No normal.','Why not?','Learn it:','Example:','Try it:','My first press',"Don't get stuck!",'Nobody is going to press it for you.',"Inspired by George Mack's 'High Agency in 30 Minutes' - highagency.com"]){if(!poster.includes(needle))throw new Error(`Poster source missing: ${needle}`)}
if((poster.match(/<text[^>]*>Why not\?<\/text>/g)||[]).length!==1)throw new Error('Speech-bubble illustration must contain Why not? exactly once');
if((poster.match(/Why not\?/g)||[]).length!==1)throw new Error('Poster must use the phrase Why not? only once, in the speech bubble');
const html=await fs.readFile(path.join(root,'dist/index.html'),'utf8');
for(const needle of ['Download PDF','Download PNG','https://www.highagency.com/','og:image','poster-preview.webp','poster.html'])if(!html.includes(needle))throw new Error(`Website missing: ${needle}`);
if(/transform\s*:\s*rotate/.test(html))throw new Error('Website preview frame is tilted');
console.log('Passed: dimensions, 300 DPI, required text, one Why not phrase, HTML source, straight preview, downloads and credits.');