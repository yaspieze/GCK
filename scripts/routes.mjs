import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
const html=readFileSync('dist/index.html','utf8');
for(const route of ['music','videos','commissions','contact']){mkdirSync(`dist/${route}`,{recursive:true});writeFileSync(`dist/${route}/index.html`,html)}
writeFileSync('dist/404.html',html);

import {cpSync,rmSync} from 'node:fs';
rmSync('docs',{recursive:true,force:true});cpSync('dist','docs',{recursive:true});writeFileSync('docs/.nojekyll','');
