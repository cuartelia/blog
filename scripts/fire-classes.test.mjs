import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read=(file)=>readFileSync(resolve(import.meta.dirname,'..',file),'utf8');
const article=read('src/content/articulos/clases-de-fuego.md');
const front=article.split('---',3)[1];

test('capítulo 2 pertenece a la serie Fuego y se fecha el 12 de diciembre',()=>{
  assert.match(front,/^series: fuego$/m);
  assert.match(front,/^chapter: 2$/m);
  assert.match(front,/^date: 2026-12-12$/m);
  assert.match(front,/^draft: false$/m);
});

test('explica cinco clases y distingue el riesgo C de un combustible',()=>{
  for(const key of ['Clase A:','Clase B:','Clase C:','Clase D:','Clase K:']){
    assert.ok(article.includes(key),'Falta '+key);
  }
  assert.match(article,/la electricidad no es el combustible/i);
  assert.match(article,/batería de ion-litio convencional no debe clasificarse automáticamente/i);
  assert.match(article,/Decreto 351\/79/);
});

test('dispone de imagen de portada y apoyos científicos accesibles',()=>{
  for(const name of ['clases-fuego-portada','clases-fuego-clasificacion','clases-fuego-mecanismos']){
    const svg=read('public/images/articulos/'+name+'.svg');
    assert.match(svg,/<title /,name);
    assert.match(svg,/<desc /,name);
    assert.match(svg,/<svg /,name);
    assert.doesNotMatch(svg,/<script|<foreignObject|onload=/i,name);
    assert.ok(article.includes('/images/articulos/'+name+'.svg'));
  }
});

test('evita convertir el capítulo en un manual de hidráulica o extintores',()=>{
  assert.doesNotMatch(article,/^## (Hidráulica|Extintores portátiles|Presión del agua)/mi);
  assert.match(article,/Ayuda memoria: ejemplos de clasificación/);
  assert.doesNotMatch(article,/artículo futuro|serie propia|Más adelante podemos|siguiente bloque de estudio|En el primer capítulo estudiamos/);
  assert.doesNotMatch(article,/Poné a prueba la clasificación|respondé mentalmente/);
  assert.match(article,/Identificar antes de actuar/i);
});

test('diagrama de extinción usa señales reconocibles de separación e inhibición',()=>{
  const svg=read('public/images/articulos/clases-fuego-mecanismos.svg');
  assert.match(svg,/Cuatro mecanismos generales de extinción/);
  assert.match(svg,/Llama y combustible separados por una barrera física/);
  assert.match(svg,/Reacciones encadenadas representadas por enlaces/);
  assert.doesNotMatch(svg,/Cuatro mecanismos, distintos efectos/);
});
