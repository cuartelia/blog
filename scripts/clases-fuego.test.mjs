import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read=(path)=>readFileSync(resolve(import.meta.dirname,'..',path),'utf8');
const article=read('src/content/articulos/clases-de-fuego.md');

test('capítulo 2 pertenece a serie Fuego y está fechado 12 de diciembre',()=>{
  assert.match(article,/^series: fuego$/m);
  assert.match(article,/^chapter: 2$/m);
  assert.match(article,/^date: 2026-12-12$/m);
  assert.match(article,/^draft: false$/m);
  assert.match(article,/^simulators: \[\]$/m);
});
test('terminología y referencias públicas verificables',()=>{
  for(const word of ['Clase A','Clase B','Clase C','Clase D','Clase K','Decreto 351/79','NFPA 10','CCOHS','USFA','aceites','energizada']){
    assert.ok(article.includes(word),'Falta referencia: '+word);
  }
  assert.match(article,/la electricidad no es el combustible/i);
  assert.match(article,/no es por sí sola una indicación táctica/i);
});
test('láminas visuales originales, accesibles y declaradas en el artículo',()=>{
  for(const name of ['clases-fuego-portada','clases-fuego-clasificacion','clases-fuego-simbolos','clases-fuego-mecanismos']){
    const svg=read('public/images/articulos/'+name+'.svg');
    assert.match(svg,/<svg /);
    assert.match(svg,/<title /);
    assert.match(svg,/<desc /);
    assert.doesNotMatch(svg,/<script|onload=|<foreignObject/i);
    assert.match(article,new RegExp(name+'\\.svg'));
  }
});

test('sin referencias a manuales internos y con disminución visual del oxidante',()=>{
  assert.doesNotMatch(article,/Federación Santafesina|manual santafesino|manual provincial|Manual de Fuego — Primer Nivel/i);
  assert.match(article,/ccohs\.ca\/oshanswers/);
  assert.match(article,/usfa\.fema\.gov\/prevention/);
  const figure=read('public/images/articulos/clases-fuego-mecanismos.svg');
  assert.match(figure,/Flecha vertical descendente/);
  assert.match(figure,/M136 96V142/);
  assert.doesNotMatch(figure,/M87 135H133/);
});
