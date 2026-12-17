// Testes de integridade e lógica sem dependências externas.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root=path.resolve(__dirname,'..');
const catalogContext={window:{addEventListener(){}}};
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
function elem(id){if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:'',hidden:false,dataset:{},classList:{add(){},remove(){},toggle(){return true},contains(){return false}},setAttribute(){},listeners:{},addEventListener(type,fn){this.listeners[type]=fn},querySelectorAll(){return this.children||[]},scrollIntoView(){},focus(){},showModal(){},close(){}});return nodes.get(id)}
const ctx={window:catalogContext.window,document:{getElementById:elem,querySelectorAll:()=>[],addEventListener(){}},localStorage:{getItem(){return null},setItem(){}},console,setTimeout:()=>0,clearTimeout(){}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'app.js'),'utf8'),ctx);
function run(s){return vm.runInContext(s,ctx)}
assert.equal(run('filtered().length'),249);
assert.match(elem('result-count').textContent,/Exibindo 24/);
const carousel=elem('categories-grid');
carousel.children=Array.from(carousel.innerHTML.matchAll(/data-category="([^"]+)"/g), ([,category],i)=>({
 dataset:{category},offsetLeft:i*120,scrollIntoView(){},
 setAttribute(key,value){this[key]=value}
}));
assert.equal(carousel.children.length,9);
assert.equal(carousel.children[0].dataset.category,'Polos');
assert.doesNotMatch(carousel.innerHTML,/Todos|aria-pressed="true"/);
assert.equal((carousel.innerHTML.match(/aria-pressed="false"/g)||[]).length,9);
carousel.clientWidth=360;
carousel.scrollBy=({left})=>{carousel.scrollLeft+=left};
carousel.scrollLeft=0;
elem('next-category').listeners.click();
assert.equal(carousel.scrollLeft,240);
elem('previous-category').listeners.click();
assert.equal(carousel.scrollLeft,0);
assert.doesNotMatch(html,/category-filters|Ver catálogo completo|Seu próximo favorito|Encontre seu estilo/i);
assert.equal((html.match(/Explore as coleções\.<\/h2>/g)||[]).length,1);
assert.deepEqual(new Set(run('categoryCards.keys()')),new Set(products.map(p=>p.category)));
for(const [cat,id] of run('categoryCards')){
 assert.equal(products.find(p=>p.id===id).category,cat);
 assert.ok(elem('categories-grid').innerHTML.includes('data-category="'+cat+'"'));
 run('choose('+JSON.stringify(cat)+')');
 assert.deepEqual(carousel.children.filter(b=>b['aria-pressed']==='true').map(b=>b.dataset.category),[cat]);
 const count=products.filter(p=>p.category===cat).length;
 assert.equal(run('filtered().length'),count);
 assert.ok(elem('result-count').textContent.startsWith(count+' '));
 assert.equal(elem('load-more').hidden,count<=24);
 run('choose('+JSON.stringify(cat)+')');
 assert.ok(carousel.children.every(b=>b['aria-pressed']==='false'));
 assert.equal(run('filtered().length'),249);
 assert.match(elem('result-count').textContent,/249 produtos encontrados · Exibindo 24/);
}
elem('search').value='LM-001';
elem('brand').value=products[0].brand;
run("choose('Polos')");
assert.equal(elem('brand').value,products[0].brand);
assert.equal(run('filtered().length'),1);
run("choose('Polos')");
assert.equal(run('category'),null);
assert.equal(elem('search').value,'LM-001');
assert.equal(elem('brand').value,products[0].brand);
assert.equal(run('filtered().length'),1);
run("choose('Chuteiras')");
assert.equal(elem('search').value,'LM-001');
assert.equal(elem('brand').value,'');
assert.equal(run('filtered().length'),0);
carousel.scrollLeft=480;
elem('reset').listeners.click();
assert.equal(carousel.scrollLeft,0);
assert.ok(carousel.children.every(b=>b['aria-pressed']==='false'));
assert.equal(elem('search').value,'');
assert.equal(elem('brand').value,'');
assert.equal(run('filtered().length'),249);
assert.equal(elem('load-more').hidden,false);
elem('load-more').listeners.click();
assert.match(elem('result-count').textContent,/Exibindo 48/);
run("choose('Polos')");assert.equal(run('filtered().length'),24);
run("choose('Polos')");
assert.match(elem('result-count').textContent,/249 produtos encontrados · Exibindo 24/);
elem('search').value='prada';assert.equal(run('filtered().length'),1);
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

for(const file of ['app.js','styles.css']){
 const hash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
 assert.ok(html.includes('"'+file+'?v='+hash.slice(0,12)+'"'), 'Atualize a versão de '+file+' em index.html para '+hash.slice(0,12));
}
