import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read=(path)=>readFileSync(resolve(import.meta.dirname,'..',path),'utf8');
const article=read('src/content/articulos/fuego.md');
const component=read('src/components/FireScienceExperiences.astro');
const behavior=read('src/components/FireScienceBehavior.astro');
const page=read('src/pages/articulos/[...slug].astro');

test('ciencia del fuego: el artículo se publica y conserva sus fundamentos',()=>{
  assert.match(article,/^draft: false$/m);
  for (const term of ['oxidación','energía de activación','tetraedro','pirólisis','conducción','convección','radiación','monóxido de carbono'])
    assert.ok(article.toLowerCase().includes(term.toLowerCase()),'Falta '+term);
});

test('enfoque científico: sin secciones de evolución de incendios estructurales',()=>{
  assert.doesNotMatch(article,/^## .*incendio|^### Incendio controlado por combustible o por ventilación/m);
  assert.doesNotMatch(article,/^## .*humo también forma parte/i);
  assert.doesNotMatch(article,/En otras entregas desarrollaremos|publicación aparte/);
});

test('diagramas SVG del artículo: archivos seguros, con título y descripción accesible',()=>{
  for(const name of ['fuego-portada','fuego-energia','fuego-transferencia']){
    const svg=read('public/images/articulos/'+name+'.svg');
    assert.match(svg,/<svg /);
    assert.match(svg,/<title /);
    assert.match(svg,/<desc /);
    assert.doesNotMatch(svg,/<script|onload=|<foreignObject/i);
    assert.match(article,new RegExp(name+'\\.svg'));
  }
});

test('tres experiencias interactivas y etiquetas accesibles',()=>{
  for(const name of ['tetra','heat','pyro']){
    assert.match(component,new RegExp('data-fire-'+name));
    assert.match(component,new RegExp('data-fire-attach="'+name+'"'));
    assert.match(behavior,new RegExp('\\[data-fire-'+name+'\\]'));
  }
  assert.match(component,/aria-pressed=/);
  assert.match(component,/role="status"/);
  assert.match(component,/FireScienceBehavior/);
  assert.match(page,/post\.id === 'fuego' && <FireScienceExperiences/);
});

test('no reactivamos otros simuladores del laboratorio',()=>{
  const availability=read('src/lib/simulator-availability.ts');
  assert.doesNotMatch(availability,/^\s*['"](?:pressure|heat)['"],?\s*$/m);
  assert.match(read('src/components/ArticleCard.astro'),/fuego-portada\.svg/);
});

test('revisión visual: el gráfico separa los rótulos de la curva y los controles son botones',()=>{
  const chart=read('public/images/articulos/fuego-energia.svg');
  assert.match(chart,/Energía de activación/);
  assert.match(chart,/Energía liberada/);
  assert.match(chart,/rect x="632" y="206"/);
  assert.match(component,/data-fire-state-label/);
  assert.match(component,/class="fire-state-flame"/);
  assert.match(component,/data-pyro-step="0"/);
  assert.match(component,/data-pyro-step="4"/);
  assert.doesNotMatch(component,/data-pyro-stage|id="fire-pyro-stage"/);
  assert.match(behavior,/flame\?\.classList\.toggle\('off'/);
  assert.match(behavior,/setStep\(Number\(b\.dataset\.pyroStep\)\)/);
});

test('capítulo 1 refuerza el módulo introductorio sin duplicar clasificación',()=>{
  for(const word of ['reacción redox','oxidación-reducción','radicales','Retroalimentación térmica','Humo: qué es','La llama:','ignición espontánea','Autoignición']){
    assert.ok(article.toLowerCase().includes(word.toLowerCase()),'Falta concepto '+word);
  }
  assert.doesNotMatch(article,/^## Clase [ABCDK]:/m);
  assert.match(article,/^date: 2026-12-11$/m);
  assert.match(article,/^chapter: 1$/m);
});

test('los diagramas de redox y retroalimentación son accesibles y no ejecutan scripts',()=>{
  for(const name of ['fuego-redox','fuego-retroalimentacion']){
    const svg=read('public/images/articulos/'+name+'.svg');
    assert.match(svg,/<svg /);
    assert.match(svg,/<title /);
    assert.match(svg,/<desc /);
    assert.doesNotMatch(svg,/<script|<foreignObject|onload=/i);
    assert.ok(article.includes('/images/articulos/'+name+'.svg'));
  }
});

test('cierre del capítulo uno sin comentarios sobre planificación editorial',()=>{
  assert.doesNotMatch(article,/En otras entregas desarrollaremos|próximo capítulo|artículo futuro|serie propia/i);
});

test('capítulo 1 mantiene progresión de conceptos sin saltos de contexto',()=>{
 const titles=[
   '¿Qué es el fuego?',
   '¿Qué ocurre químicamente cuando algo arde?',
   '¿Cómo se inicia una combustión?',
   'El triángulo del fuego',
   'El tetraedro del fuego: una reacción que se mantiene',
   '¿Arde la madera o arden los gases que produce?',
   'Calor y temperatura: una diferencia fundamental',
   '¿Cómo se transfiere el calor?',
   'Retroalimentación térmica: ¿cómo puede mantenerse el aporte de combustible?',
   'Combustión completa e incompleta: ¿qué cambia?',
   'Humo: qué es y qué puede contener',
   'La llama: luz y reacción química',
   '¿Qué relación tiene todo esto con la extinción?'
 ];
 let previous=-1;
 for(const title of titles){
   const index=article.indexOf('## '+title);
   assert.ok(index>previous, 'Sección fuera de orden o ausente: '+title);
   previous=index;
 }
 assert.match(article,/¿qué cambia dentro de las sustancias/i);
 assert.match(article,/¿por qué hace falta una fuente de ignición/i);
 assert.match(article,/antes de hablar de cómo la llama puede aportar/i);
 assert.match(article,/¿qué productos aparecen al final/i);
 assert.match(article,/Esto nos lleva a preguntarnos qué es el humo/i);
 assert.match(article,/reacción redox describe el cambio químico/i);
});
