'use strict';
// Número fornecido no HTML original. Altere aqui se o atendimento mudar.
const WHATSAPP = '5541997334345';
const catalog = window.PRIME_CATALOG || [];
const byId = new Map(catalog.map(p => [p.id, p]));
const $ = id => document.getElementById(id);
const PAGE_SIZE = 24;
const categoryCards = new Map([
 ['Polos','LM-001'],['Camisetas','LM-200'],['Inverno','LM-249'],
 ['Tênis','LM-024'],['Tênis de grife','LM-216'],['Relógios','LM-060'],
 ['Bermudas','LM-168'],['Chuteiras','LM-074'],['Chinelos','LM-150']
]);
const CATEGORIES = ['Todos', ...categoryCards.keys()];
const carousel = $('categories-grid');
const normalize = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const escape = text => String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const wa = msg => 'https://wa.me/'+WHATSAPP+'?text='+encodeURIComponent(msg);
const sizesFor = p => p.category==='Relógios' ? ['A confirmar'] : ['Tênis','Tênis de grife','Chuteiras','Chinelos'].includes(p.category) ? ['A confirmar','37','38','39','40','41','42','43','44'] : ['A confirmar','P','M','G','GG'];
let saved = {};
try {
 const raw=JSON.parse(localStorage.getItem('prime-men-selection-v1')||'{}');
 if(raw && typeof raw==='object'&&!Array.isArray(raw)) for(const [id,size] of Object.entries(raw)) if(byId.has(id)&&sizesFor(byId.get(id)).includes(size)) saved[id]=size;
} catch(e){}
let category='Todos', limit=PAGE_SIZE, detailId=null, selectedSizes={}, toastTimer;
const saveState=()=>{try{localStorage.setItem('prime-men-selection-v1',JSON.stringify(saved));}catch(e){}};
function setContactLinks(){
 document.querySelectorAll('[data-contact]').forEach(a=>{
  a.href=wa(a.dataset.message||'Olá! Vim pelo site da Prime Men Imports e gostaria de informações.');
  a.target='_blank';a.rel='noopener noreferrer';
 });
}
function card(p){
 const isSaved=Object.hasOwn(saved,p.id);
 return '<article class="product"><button class="product-image" data-product="'+p.id+'" aria-label="Ver detalhes de '+escape(p.name)+'"><img src="'+p.image+'" alt="'+escape(p.name)+'" loading="lazy" decoding="async" width="650" height="650"></button><button class="save" data-save="'+p.id+'" aria-label="'+(isSaved?'Remover da':'Adicionar à')+' seleção: '+escape(p.name)+'" aria-pressed="'+isSaved+'">'+(isSaved?'♥':'♡')+'</button><div class="product-body"><p class="brand-label">'+escape(p.brand)+'</p><button class="product-title" data-product="'+p.id+'">'+escape(p.name)+'</button><p class="price">Valor sob consulta</p><button class="product-action" data-product="'+p.id+'">Ver detalhes ↗</button></div></article>';
}
function updateCarousel(){
 const end=carousel.scrollWidth-carousel.clientWidth;
 $('previous-category').disabled=carousel.scrollLeft<=1;
 $('next-category').disabled=carousel.scrollLeft>=end-1;
}
function moveCarousel(direction){
 const [first,second]=carousel.children;
 const step=second.offsetLeft-first.offsetLeft;
 carousel.scrollBy({left:direction*step*Math.max(1,Math.floor(carousel.clientWidth/step)-1)});
}
function renderCategories(){
 const photo=cat=>'<img src="'+byId.get(categoryCards.get(cat)).image+'" alt="" decoding="async" width="650" height="650">';
 carousel.innerHTML=CATEGORIES.map(cat=>{
  const images=cat==='Todos' ? ['Polos','Relógios','Tênis','Inverno'].map(photo).join('') : photo(cat);
  return '<button class="category-card" data-category="'+escape(cat)+'" aria-pressed="'+(cat===category)+'"><span class="category-image">'+images+'</span><span class="category-label">'+escape(cat)+'</span></button>';
 }).join('');
 updateCarousel();
}
function renderBrands(){
 const select=$('brand'), previous=select.value;
 const brands=[...new Set(catalog.filter(p=>category==='Todos'||p.category===category).map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 select.innerHTML='<option value="">Todas as marcas</option>'+brands.map(b=>'<option value="'+escape(b)+'">'+escape(b)+'</option>').join('');
 select.value=brands.includes(previous)?previous:'';
}
function filtered(){
 const terms=normalize($('search').value).trim().split(/\s+/).filter(Boolean), brand=$('brand').value;
 return catalog.filter(p=>(category==='Todos'||p.category===category)&&(!brand||p.brand===brand)&&terms.every(t=>normalize(p.name+' '+p.brand+' '+p.category+' '+p.id).includes(t)));
}
function renderCatalog(){
 const products=filtered();
 $('result-count').textContent=products.length+' '+(products.length===1?'produto encontrado':'produtos encontrados')+(products.length>limit?' · Exibindo '+limit:'');
 $('catalog-grid').innerHTML=products.slice(0,limit).map(card).join('')||'<p class="empty">Nenhum produto encontrado. Tente outro termo ou limpe os filtros.</p>';
 $('load-more').hidden=products.length<=limit;
}
function choose(cat){
 if(!CATEGORIES.includes(cat)) return;
 category=cat;limit=PAGE_SIZE;
 carousel.querySelectorAll('[data-category]').forEach(button=>{
  const active=button.dataset.category===category;
  button.setAttribute('aria-pressed',String(active));
  if(active) button.scrollIntoView({block:'nearest',inline:'nearest'});
 });
 renderBrands();renderCatalog();
}
function resetFilters(){
 $('brand').value='';$('search').value='';
 choose('Todos');
}
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2200);}
function updateFavoriteUI(){
 $('favorite-count').textContent=Object.keys(saved).length;
 document.querySelectorAll('[data-save]').forEach(b=>{const id=b.dataset.save,pressed=Object.hasOwn(saved,id);b.setAttribute('aria-pressed',String(pressed));b.setAttribute('aria-label',(pressed?'Remover da':'Adicionar à')+' seleção: '+byId.get(id)?.name);b.textContent=b.classList.contains('detail-save')?(pressed?'♥ Salvo na seleção':'♡ Salvar na seleção'):(pressed?'♥':'♡');});
 renderFavorites();
}
function toggleSave(id){
 const p=byId.get(id);if(!p)return;
 if(Object.hasOwn(saved,id)){delete saved[id];toast('Produto removido da seleção.');}
 else {saved[id]=selectedSizes[id]||'A confirmar';toast('Produto salvo na sua seleção.');}
 saveState();updateFavoriteUI();
}
function openDetail(id){
 const p=byId.get(id);if(!p)return;detailId=id;
 const size=selectedSizes[id]||saved[id]||'A confirmar';
 $('product-detail').innerHTML='<div class="detail-layout"><div class="detail-photo"><img src="'+p.detail+'" alt="'+escape(p.name)+'"></div><div class="detail-copy"><p class="brand-label">'+escape(p.brand)+' · '+p.id+'</p><h2>'+escape(p.name)+'</h2><p class="price">Valor sob consulta</p><p class="muted">Confirme disponibilidade, medidas, prazo e condições diretamente com nossa equipe. Imagem do catálogo.</p><label>Tamanho ou numeração<select id="detail-size">'+sizesFor(p).map(s=>'<option'+(s===size?' selected':'')+'>'+s+'</option>').join('')+'</select></label><a class="button dark-button" id="detail-whatsapp" target="_blank" rel="noopener noreferrer" href="#">Consultar pelo WhatsApp ↗</a><button class="button outline-button detail-save" data-save="'+id+'">♡ Salvar na seleção</button></div></div>';
 $('detail-size').addEventListener('change',()=>{const newSize=$('detail-size').value;selectedSizes[id]=newSize;if(Object.hasOwn(saved,id)){saved[id]=newSize;saveState();renderFavorites()}updateDetailLink()});
 updateDetailLink();updateFavoriteUI();$('product-dialog').showModal();
}
function updateDetailLink(){
 const p=byId.get(detailId);if(!p||!$('detail-size'))return;
 $('detail-whatsapp').href=wa('Olá! Vim pelo site da Prime Men Imports. Gostaria de consultar valor e disponibilidade de '+p.name+' ('+p.id+'). Tamanho: '+$('detail-size').value+'.');
}
function renderFavorites(){
 const entries=Object.entries(saved).filter(([id])=>byId.has(id));
 $('favorite-list').innerHTML=entries.length?entries.map(([id,size])=>{const p=byId.get(id);return '<div class="favorite-item"><img src="'+p.image+'" alt=""><div><p>'+escape(p.name)+'</p><small>'+escape(p.brand)+' · '+id+' · '+escape(size)+'</small></div><button data-remove="'+id+'" aria-label="Remover '+escape(p.name)+'">×</button></div>'}).join(''):'<p class="empty">Sua seleção está vazia. Toque no coração de um produto para salvá-lo.</p>';
 const btn=$('favorite-whatsapp');
 btn.setAttribute('aria-disabled',String(entries.length===0));
 btn.tabIndex=entries.length?0:-1;
 btn.href=entries.length?wa('Olá! Vim pelo site da Prime Men Imports. Gostaria de consultar valor e disponibilidade desta seleção:\n'+entries.map(([id,size])=>'- '+byId.get(id).name+' ('+id+') / tamanho: '+size).join('\n')):'#';
}
function closeMenu(){ $('navigation').classList.remove('open');$('menu-toggle').setAttribute('aria-expanded','false'); }
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-product],[data-save],[data-category],[data-close],[data-remove]');if(!el)return;
 if(el.dataset.category){e.preventDefault();choose(el.dataset.category);return;}
 if(el.dataset.save){toggleSave(el.dataset.save);return;}
 if(el.dataset.product){openDetail(el.dataset.product);return;}
 if(el.dataset.close){$(el.dataset.close).close();return;}
 if(el.dataset.remove){toggleSave(el.dataset.remove);}
});
$('search').addEventListener('input',()=>{limit=PAGE_SIZE;renderCatalog()});
$('brand').addEventListener('change',()=>{limit=PAGE_SIZE;renderCatalog()});
$('reset').addEventListener('click',resetFilters);
$('previous-category').addEventListener('click',()=>moveCarousel(-1));
$('next-category').addEventListener('click',()=>moveCarousel(1));
carousel.addEventListener('scroll',updateCarousel);
window.addEventListener('resize',updateCarousel);
$('load-more').addEventListener('click',()=>{limit+=PAGE_SIZE;renderCatalog()});
$('menu-toggle').addEventListener('click',()=>{const open=$('navigation').classList.toggle('open');$('menu-toggle').setAttribute('aria-expanded',String(open));});
$('navigation').querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
$('search-toggle').addEventListener('click',()=>{$('search').scrollIntoView({block:'center'});$('search').focus({preventScroll:true});closeMenu()});
$('favorites-toggle').addEventListener('click',()=>{renderFavorites();$('favorite-dialog').showModal()});
$('favorite-whatsapp').addEventListener('click',e=>{if(!Object.keys(saved).length)e.preventDefault()});
for(const id of ['favorite-dialog','product-dialog']) $(id).addEventListener('click',e=>{if(e.target===$(id)){const r=$(id).getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$(id).close()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
setContactLinks();renderCategories();renderBrands();renderCatalog();updateFavoriteUI();
