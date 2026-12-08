const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const state = { products: JSON.parse(localStorage.getItem('sw_products') || '[]'), cart: JSON.parse(localStorage.getItem('sw_cart') || '[]'), filter:'all', query:'' };
const faNum = n => Number(n||0).toLocaleString('fa-IR');
const money = n => `${faNum(n)} تومان`;
function persist(){localStorage.setItem('sw_products',JSON.stringify(state.products));localStorage.setItem('sw_cart',JSON.stringify(state.cart))}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2400)}
function renderProducts(){
 const list=state.products.filter(p=>(state.filter==='all'||p.category===state.filter)&&(`${p.name} ${p.category}`).toLowerCase().includes(state.query.toLowerCase()));
 $('#resultCount').textContent=`${faNum(list.length)} محصول`;
 const grid=$('#productGrid');
 if(!list.length){grid.innerHTML=`<div class="empty-collection"><div class="empty-watch">◷</div><h3>${state.products.length?'محصولی با این مشخصات پیدا نشد':'کالکشن در حال آماده‌سازی است'}</h3><p>${state.products.length?'عبارت جست‌وجو یا دسته‌بندی را تغییر بده.':'به‌زودی ساعت‌های منتخب SOBHANWHACH اینجا قرار می‌گیرند.'}</p><span>COMING SOON</span></div>`;return}
 grid.innerHTML=list.map(p=>`<article class="product-card"><div class="product-photo"><img src="${escapeHtml(p.image||'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80')}" alt="${escapeHtml(p.name)}"></div><div class="product-info"><div><h3>${escapeHtml(p.name)}</h3><small>SOBHANWHACH COLLECTION</small><span class="product-price">${money(p.price)}</span></div><button class="add-cart" data-add="${p.id}">افزودن به سبد +</button></div></article>`).join('');
}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderCart(){
 $('#cartCount').textContent=faNum(state.cart.reduce((a,x)=>a+x.qty,0));
 $('#cartTotal').textContent=money(state.cart.reduce((a,x)=>a+x.price*x.qty,0));
 $('#cartItems').innerHTML=state.cart.length?state.cart.map(x=>`<div class="cart-row"><img src="${escapeHtml(x.image)}" alt=""><div><strong>${escapeHtml(x.name)}</strong><small>${faNum(x.qty)} × ${money(x.price)}</small></div></div>`).join(''):'<div class="cart-empty">سبد خرید شما هنوز خالی است.</div>';
}
function renderAdmin(){
 $('#adminList').innerHTML=state.products.length?state.products.map(p=>`<div class="admin-item"><span>${escapeHtml(p.name)} — ${money(p.price)}</span><span><button data-edit="${p.id}">ویرایش</button> · <button data-delete="${p.id}">حذف</button></span></div>`).join(''):'<p class="admin-note">هنوز محصولی اضافه نشده است.</p>';
}
function openCart(){ $('#cartDrawer').classList.add('open');$('#overlay').classList.add('show') }
function closePanels(){ $('#cartDrawer').classList.remove('open');$('#overlay').classList.remove('show') }
$('#menuToggle').addEventListener('click',()=>$('#nav').classList.toggle('open'));
$$('#nav a').forEach(a=>a.addEventListener('click',()=>$('#nav').classList.remove('open')));
$('#cartToggle').addEventListener('click',openCart);
$('#overlay').addEventListener('click',closePanels);
$$('[data-close]').forEach(b=>b.addEventListener('click',closePanels));
$('#searchToggle').addEventListener('click',()=>$('#searchPanel').classList.toggle('open'));
$('#searchClose').addEventListener('click',()=>$('#searchPanel').classList.remove('open'));
$('#searchInput').addEventListener('input',e=>{state.query=e.target.value;renderProducts()});
$$('.filter').forEach(b=>b.addEventListener('click',()=>{$$('.filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');state.filter=b.dataset.filter;renderProducts()}));
$('#productGrid').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const p=state.products.find(x=>x.id===b.dataset.add);if(!p)return;const found=state.cart.find(x=>x.id===p.id);found?found.qty++:state.cart.push({...p,qty:1});persist();renderCart();toast('به سبد خرید اضافه شد');});
$('#checkoutBtn').addEventListener('click',()=>toast('برای فعال شدن ثبت سفارش، ابتدا باید دیتابیس و درگاه پرداخت متصل شوند.'));
$('#newsletterForm').addEventListener('submit',e=>{e.preventDefault();toast('ممنون از همراهی شما!');e.target.reset()});
$('#adminTrigger').addEventListener('click',()=>{$('#adminModal').classList.add('open');renderAdmin()});
$('#adminClose').addEventListener('click',()=>$('#adminModal').classList.remove('open'));
$('#productForm').addEventListener('submit',e=>{
 e.preventDefault();const id=$('#editId').value||crypto.randomUUID();
 const product={id,name:$('#pName').value.trim(),price:Number($('#pPrice').value),image:$('#pImage').value.trim(),category:$('#pCategory').value};
 const index=state.products.findIndex(p=>p.id===id);index>=0?state.products[index]=product:state.products.push(product);
 persist();renderProducts();renderAdmin();e.target.reset();$('#editId').value='';toast('محصول در همین مرورگر ذخیره شد');
});
$('#adminList').addEventListener('click',e=>{
 const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');
 if(edit){const p=state.products.find(x=>x.id===edit.dataset.edit);if(!p)return;$('#editId').value=p.id;$('#pName').value=p.name;$('#pPrice').value=p.price;$('#pImage').value=p.image||'';$('#pCategory').value=p.category;window.scrollTo({top:0,behavior:'smooth'});}
 if(del){state.products=state.products.filter(p=>p.id!==del.dataset.delete);persist();renderProducts();renderAdmin();toast('محصول حذف شد');}
});
renderProducts();renderCart();
