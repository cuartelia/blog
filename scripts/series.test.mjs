import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const read=(file)=>readFileSync(resolve(root,file),'utf8');
const frontmatter=(file)=>{
 const data=read(file).split('---')[1]||'';
 const value=(name)=>data.match(new RegExp('^'+name+':\\s*(.*)$','m'))?.[1]?.trim().replace(/^['"]|['"]$/g,'');
 return {series:value('series'),chapter:value('chapter'),draft:value('draft')};
};

test('serie Fuego: catálogo y capítulo inicial',()=>{
 const series=read('src/content/series/fuego.md');
 const fire=frontmatter('src/content/articulos/fuego.md');
 assert.match(series,/^title: 'Fuego'$/m);
 assert.equal(fire.series,'fuego');
 assert.equal(fire.chapter,'1');
 assert.equal(fire.draft,'false');
 assert.match(read('src/content/articulos/fuego.md'),/^date: 2026-12-11$/m);
 assert.match(series,/^date: 2026-12-11$/m);
});

test('referencias de series: no hay series faltantes ni números repetidos',()=>{
 const seriesIds=new Set(readdirSync(resolve(root,'src/content/series')).filter(x=>x.endsWith('.md')).map(x=>x.slice(0,-3)));
 const seen=new Set();
 for(const file of readdirSync(resolve(root,'src/content/articulos')).filter(x=>x.endsWith('.md'))){
   const metadata=frontmatter('src/content/articulos/'+file);
   if(metadata.chapter && !metadata.series) assert.fail(file+' tiene chapter sin series');
   if(!metadata.series) continue;
   assert.ok(seriesIds.has(metadata.series),file+': serie desconocida');
   assert.ok(Number.isSafeInteger(Number(metadata.chapter)) && Number(metadata.chapter)>0,file+': capítulo inválido');
   const key=metadata.series+':'+metadata.chapter;
   assert.ok(!seen.has(key),'capítulo duplicado '+key);
   seen.add(key);
 }
});

test('navegación editorial, rutas y visibilidad de capítulos',()=>{
 const page=read('src/pages/articulos/[...slug].astro');
 const seriesPage=read('src/pages/series/[slug].astro');
 const index=read('src/pages/series/index.astro');
 const navigation=read('src/components/SeriesNavigation.astro');
 const library=read('src/pages/biblioteca.astro');
 const sitemap=read('src/pages/sitemap.xml.ts');
 const helper=read('src/lib/series.ts');
 assert.match(read('src/content.config.ts'),/export const collections = \{ articulos, series \}/);
 assert.match(page,/<SeriesNavigation/);
 assert.match(page,/post\.data\.series/);
 assert.match(seriesPage,/getStaticPaths/);
 assert.match(seriesPage,/publishedChapters/);
 assert.match(index,/getCollection\('series'/);
 assert.match(library,/SeriesCard/);
 assert.match(library,/const entries =/);
 assert.match(library,/data-kind="serie"/);
 assert.match(sitemap,/\/series\//);
 assert.match(navigation,/rel="next"/);
 assert.match(navigation,/rel="prev"/);
 assert.match(helper,/!post\.data\.draft/);
 assert.match(seriesPage,/\!data\.draft/);
});

test('la Biblioteca muestra una tarjeta por serie dentro del mismo catálogo',()=>{
 const library=read('src/pages/biblioteca.astro');
 const card=read('src/components/SeriesCard.astro');
 assert.match(library,/posts\.filter\(item => !item\.data\.series/);
 assert.match(library,/publishedChapters\(item, posts\)/);
 assert.match(library,/data-href=\{path\(`series\//);
 assert.match(library,/entry\.chapters\.flatMap/);
 assert.match(library,/card\.dataset\.category\?\.split\('\|'\)/);
 assert.match(card,/class="article-card article-card--fire article-card--series"/);
 assert.match(card,/Serie: \{series\.data\.title\}/);
 assert.match(card,/capítulo publicado/);
 assert.doesNotMatch(library,/APRENDÉ EN SERIE/);
});

test('fecha de serie visible en ficha y catálogo',()=>{
  assert.match(read('src/content.config.ts'),/date: z\.coerce\.date\(\)/);
  assert.match(read('src/components/SeriesCard.astro'),/formattedDate\(series\.data\.date\)/);
  assert.match(read('src/pages/series/[slug].astro'),/formattedDate\(item\.data\.date\)/);
  assert.match(read('src/pages/series/[slug].astro'),/formattedDate\(chapter\.data\.date\)/);
});
