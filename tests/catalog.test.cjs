// Testes de integridade e lógica sem dependências externas.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root=path.resolve(__dirname,'..');
const catalogContext={window:{}};
vm.createContext(catalogContext);
vm.runInContext(fs.readFileSync(path.join(root,'catalog.js'),'utf8'),catalogContext);
const products=catalogContext.window.PRIME_CATALOG;
assert.equal(products.length,249);
assert.equal(new Set(products.map(p=>p.id)).size,products.length);
for(const p of products){
 assert.ok(p.id&&p.name&&p.category&&p.brand);
 for(const key of ['image','detail']) assert.ok(fs.existsSync(path.join(root,p[key])),p.id+' '+key);
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const nodes=new Map();
function elem(id){if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:'',hidden:false,dataset:{},classList:{add(){},remove(){},toggle(){return true},contains(){return false}},setAttribute(){},addEventListener(){},querySelectorAll(){return[]},scrollIntoView(){},focus(){},showModal(){},close(){}});return nodes.get(id)}
const ctx={window:catalogContext.window,document:{getElementById:elem,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},console,setTimeout:()=>0,clearTimeout(){}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'app.js'),'utf8'),ctx);
function run(s){return vm.runInContext(s,ctx)}
assert.equal(run('filtered().length'),249);
assert.match(elem('result-count').textContent,/Exibindo 24/);
run("choose('Polos',false)");assert.equal(run('filtered().length'),24);
run("choose('Todos',false)");elem('search').value='prada';assert.equal(run('filtered().length'),1);
elem('search').value='tenis';assert.ok(run('filtered().length')>100);
elem('search').value='LM-249';assert.equal(run('filtered()[0].name'),'Jaqueta Prada');
elem('search').value='';elem('brand').value='Rolex';assert.equal(run('filtered().length'),7);
elem('brand').value='';run("toggleSave('LM-249')");assert.equal(elem('favorite-count').textContent,1);
assert.match(decodeURIComponent(elem('favorite-whatsapp').href),/Jaqueta Prada/);
run("toggleSave('LM-249')");assert.equal(elem('favorite-count').textContent,0);
const hero = html.match(/<section class="hero">([\s\S]*?)<\/section>/);
assert.ok(hero);
assert.doesNotMatch(hero[1], /<(img|picture)\b/i);
assert.ok(hero[1].includes('<h1>O estilo está nos <em>detalhes</em>.</h1>'));
assert.ok(hero[1].includes('Do essencial ao visual completo. Descubra uma seleção de moda masculina, calçados e acessórios que traduzem sua identidade.'));
assert.match(hero[1], /href="#catalogo"[^>]*>Explorar coleção<\/a>/);
assert.doesNotMatch(html, /featured-grid|destaques|Peças em destaque|Inspiração Prime Men|editorial/i);
assert.equal(nodes.has('featured-grid'), false);
for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) {
  assert.ok(html.includes('id="' + target + '"'), 'Destino ausente: ' + target);
}

console.log('OK: 249 referências, 498 imagens, filtros, busca, seleção e link contextualizado.');
