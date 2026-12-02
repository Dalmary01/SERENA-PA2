'use strict';
// SERENA – MVP educativo. Los productos, cobros y pedidos son simulaciones.
const PRODUCTS = [
 {id:1,name:'Sérum hidratante botánico',price:89,cat:'preparacion',desc:'Sérum facial con aloe vera en la fórmula propuesta, concebido para preparar la piel antes del maquillaje.',longDesc:'El sérum abre la rutina facial de SERENA. Su fórmula conceptual contempla ingredientes hidratantes de origen vegetal, entre ellos el aloe vera. Se plantea como un paso de preparación para incorporar antes de la base o continuar con la rutina sin maquillaje.'},
 {id:2,name:'Protector solar facial FPS 50',price:79,cat:'preparacion',desc:'Protector solar facial de inspiración botánica para el último paso antes del maquillaje. El FPS 50 propuesto está sujeto a validación.',longDesc:'Concebido para cerrar la preparación del rostro, este protector solar facial se propone como el paso entre el cuidado de la piel y la base. Su fórmula sigue la inspiración botánica de SERENA. El FPS 50 es un objetivo de la propuesta, sujeto a ensayos de eficacia y a la aprobación aplicable.'},
 {id:3,name:'Base botánica',price:89,cat:'rostro',desc:'Base facial con pigmentos minerales y componentes vegetales en la fórmula propuesta, pensada para unificar visualmente el tono.',longDesc:'La base botánica da comienzo al maquillaje del rostro una vez preparada la piel. Su fórmula conceptual reúne pigmentos minerales y componentes de origen vegetal. Está pensada para dar al rostro un tono visualmente más uniforme sobre el que aplicar rubor o iluminador.'},
 {id:4,name:'Rubor de betarraga',price:69,cat:'rostro',desc:'Rubor inspirado en el color de la betarraga, pensado para dar un toque de color a las mejillas.',longDesc:'La betarraga inspira el color de este rubor, cuya fórmula propuesta incorpora pigmentos derivados de ella. Aplícalo sobre las mejillas, después de la base o directamente sobre la piel, para llevar el foco del maquillaje a esa zona del rostro.'},
 {id:5,name:'Polvo compacto de arroz',price:72,cat:'rostro',desc:'Polvo compacto con almidón de arroz en la fórmula propuesta, concebido para rematar el maquillaje del rostro.',longDesc:'El almidón de arroz es el ingrediente distintivo de la fórmula conceptual de este polvo compacto. Su lugar está al final del maquillaje del rostro. Puedes reservarlo para la frente, la nariz y el mentón, o incorporarlo como toque final sobre la base.'},
 {id:6,name:'Iluminador botánico',price:74,cat:'rostro',desc:'Iluminador con pigmentos minerales y componentes vegetales en la fórmula propuesta, pensado para destacar los puntos altos del rostro.',longDesc:'Un acento de luz puede cambiar el énfasis del maquillaje. Este iluminador propone combinar pigmentos minerales e ingredientes de origen vegetal para dar protagonismo a zonas precisas, como la parte alta de los pómulos o el arco de la ceja. Se incorpora como toque final.'},
 {id:7,name:'Paleta de sombras minerales',price:95,cat:'ojos',desc:'Paleta de sombras con pigmentos minerales en la fórmula propuesta, pensada para combinar tonos y dar profundidad a la mirada.',longDesc:'La paleta reúne sombras concebidas con pigmentos minerales para construir el maquillaje de ojos a tu manera. Puedes usar un solo tono sobre el párpado o combinar dos y concentrar el más oscuro en el pliegue para dar profundidad a la mirada.'},
 {id:8,name:'Máscara de pestañas botánica',price:58,cat:'ojos',desc:'Máscara de pestañas con componentes vegetales en la fórmula propuesta, pensada para definir las pestañas.',longDesc:'Este último gesto del maquillaje de ojos dirige la atención a las pestañas. La fórmula conceptual contempla componentes cosméticos de origen vegetal. Puedes incorporar la máscara después de las sombras o usarla sola para dar definición a la mirada.'},
 {id:9,name:'Labial de betarraga',price:59,cat:'ojos',desc:'Labial con pigmentos derivados de la betarraga en la fórmula propuesta, para dar protagonismo a los labios.',longDesc:'La fórmula conceptual de este labial combina pigmentos derivados de la betarraga con componentes emolientes. Su papel en la rutina es aportar color a los labios. Llévalo como el centro del maquillaje o acompáñalo con sombras discretas para mantener el énfasis en la boca.'},
 {id:10,name:'Bálsamo labial de frutos rojos',price:42,cat:'ojos',desc:'Bálsamo con extractos de frutos rojos en la fórmula propuesta, pensado para preparar los labios antes del color.',longDesc:'Este bálsamo se concibe como un paso de cuidado labial que puedes usar por sí solo o antes del labial. Su fórmula conceptual reúne extractos de frutos rojos e ingredientes acondicionadores de origen vegetal.'}
];
const CATS={preparacion:'Preparación y protección facial',rostro:'Maquillaje de rostro',ojos:'Maquillaje de ojos y labios'};
const fmt=n=>'S/ '+n.toFixed(2);
const getProduct=id=>PRODUCTS.find(p=>p.id===Number(id));
function readSaved(storage, key) {
  try {
    return JSON.parse(window[storage].getItem(key));
  } catch {
    return null;
  }
}
function save(storage, key, value) {
  try {
    window[storage].setItem(key, JSON.stringify(value));
  } catch {
    // The current tab can still run when browser storage is unavailable.
  }
}
const savedCart = readSaved('localStorage', 'serena_cart');
let cart = Object.fromEntries(PRODUCTS.map(({id}) => [
  id, Math.max(0, Math.min(99, Math.trunc(Number(savedCart?.[id]) || 0)))
]).filter(([, quantity]) => quantity > 0));
let category='todos'; let searchQuery='';let qty=1;let delivery='envio';let zone='lima';
let shippingComplete = false;
let promo = false;
const savedOrder = readSaved('sessionStorage', 'serena_last_order');
let lastOrder = savedOrder &&
  typeof savedOrder.number === 'string' &&
  typeof savedOrder.payment === 'string' &&
  typeof savedOrder.zone === 'string' &&
  Number.isFinite(savedOrder.total) &&
  Number.isFinite(savedOrder.shipping) &&
  Array.isArray(savedOrder.items) && savedOrder.items.length > 0 &&
  savedOrder.items.every(item => item && typeof item.name === 'string' &&
    Number.isFinite(item.price) && Number.isInteger(item.quantity) && item.quantity > 0)
  ? savedOrder : null;
const DELIVERY_ZONES={lima:{name:'Lima Metropolitana',fee:12},callao:{name:'Callao',fee:15},regiones:{name:'Otras ciudades del Perú',fee:25}};
const cartEntries=()=>Object.entries(cart).map(([id,q])=>({p:getProduct(id),qty:Math.min(99,Number(q)||0)})).filter(r=>r.p&&r.qty>0);
const subtotal=()=>cartEntries().reduce((sum,r)=>sum+r.p.price*r.qty,0);
const shipping=()=>delivery==='recojo'?0:DELIVERY_ZONES[zone].fee;
const app=document.getElementById('app');
const hero=app.querySelector('.hero').outerHTML;
const img=p=>`assets/producto-${p.id}.jpg`;
function persist(){save('localStorage','serena_cart',cart);document.getElementById('cartCount').textContent=cartEntries().reduce((s,r)=>s+r.qty,0)}
let toastTimer;function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2800)}
function addToCart(id,q=1){if(!getProduct(id))return;cart[id]=Math.min(99,(Number(cart[id])||0)+Number(q));persist();toast('Producto agregado al carrito')}
function updateCart(id,delta){cart[id]=Math.max(0,Math.min(99,(cart[id]||0)+delta));if(!cart[id])delete cart[id];persist();render()}
function removeCart(id){delete cart[id];persist();render()}
function route(hash){location.hash=hash}
const lines=`<section class="section"><div class="container"><p class="eyebrow center">Una rutina integral</p><h2 class="center">Nuestras tres líneas</h2><div class="line-grid">${Object.entries(CATS).map(([key,name])=>`<div class="line-tile"><h3>${name}</h3><a href="#catalogo" data-filter="${key}">EXPLORAR PRODUCTOS →</a></div>`).join('')}</div></div></section>`;
const qrPromo=`<section class="qr-promo container" aria-label="Campaña móvil por código QR"><div><p class="eyebrow">Descubre SERENA desde tu celular</p><h2>Escanea y explora nuestro catálogo</h2><p>Comparte este código QR en una publicación o material académico. Lleva directamente al catálogo móvil de nuestros diez productos.</p><a class="btn secondary" href="assets/qr-catalogo-serena.png" download>GUARDAR QR →</a></div><a href="#catalogo" aria-label="Abrir catálogo"><img loading="lazy" src="assets/qr-catalogo-serena.png" alt="Código QR para abrir el catálogo SERENA"></a></section>`;
const warning='<p class="disclaimer">* SERENA es una propuesta académica: las formulaciones, propiedades, FPS y comercialización están sujetos a validación técnica, sanitaria y de eficacia.</p>';
const benefits='<div class="info-band"><span>♧ Ingredientes de inspiración botánica</span><span>♡ Belleza consciente</span><span>❀ Envases responsables (propuesta)</span><span>♙ Experiencia digital práctica</span></div>';
function home(){return `${hero}${lines}${qrPromo}<section class="section"><div class="container"><p class="eyebrow center">Selección SERENA</p><h2 class="center">Descubre nuestros favoritos</h2><div class="products">${[1,4,7,9,10].map(id=>productCard(getProduct(id))).join('')}</div><p class="center" style="margin-top:30px"><a class="btn secondary" href="#catalogo">Ver todo el catálogo →</a></p>${warning}</div></section>`}
function productCard(p){return `<article class="product-card"><a href="#producto/${p.id}" class="product-photo" aria-label="Ver ${p.name}"><img src="${img(p)}" alt="Presentación conceptual de ${p.name}" loading="lazy"></a><div class="product-copy"><h3>${p.name}</h3><div class="grow"></div><div class="product-card-bottom"><b>${fmt(p.price)}</b><button class="add-icon" data-add="${p.id}" type="button" aria-label="Agregar ${p.name} al carrito">+</button></div></div></article>`}
function catalog(){const visible=PRODUCTS.filter(p=>(category==='todos'||p.cat===category)&&p.name.toLowerCase().includes(searchQuery.toLowerCase()));return `<div class="banner"><div class="container"><p class="eyebrow">SERENA</p><h1>Catálogo</h1><p>Diez propuestas de maquillaje botánico organizadas en tres líneas para tu rutina de belleza.</p></div></div><section class="container section" style="padding-top:0"><div class="searchbar"><input aria-label="Buscar en el catálogo" id="productSearch" placeholder="Buscar productos…" value="${searchQuery.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')}"></div><div class="filters">${[['todos','Todos'],...Object.entries(CATS)].map(([id,label])=>`<button type="button" data-filter="${id}" class="chip ${id===category?'active':''}">${label}</button>`).join('')}</div><div class="products">${visible.map(productCard).join('')}</div>${visible.length?'':'<p>No encontramos productos con ese nombre.</p>'}${warning}</section>`}
function detail(id){const p=getProduct(id);if(!p)return notFound();qty=1;return `<div class="container"><div class="product-detail"><div><img class="detail-photo" src="${p.id===9?'assets/labial-detalle.jpg':img(p)}" alt="Producto conceptual ${p.name}">${benefits}</div><div class="detail-copy"><p class="eyebrow"><a href="#catalogo">Catálogo</a> / ${CATS[p.cat]}</p><h1>${p.name}</h1><div class="detail-price">${fmt(p.price)}</div><p>${p.desc}</p><p class="note">Esta ficha describe una fórmula conceptual del proyecto integrador SERENA. No es una afirmación de composición o eficacia de un producto comercial.</p><div class="detail-qty"><label>Cantidad</label><div class="counter"><button type="button" id="qtyLess" aria-label="Reducir cantidad">−</button><span id="qtyDisplay">1</span><button type="button" id="qtyMore" aria-label="Aumentar cantidad">+</button></div></div><div class="detail-actions"><button class="btn" data-detail-add="${id}">AGREGAR AL CARRITO</button><button class="btn secondary" data-buy="${id}">CONTINUAR COMPRA →</button></div><h3>Información del producto</h3><p>${p.longDesc}</p><a class="text-btn" href="#catalogo">← Volver al catálogo</a></div></div></div>`}
function banner(title,subtitle){return `<div class="banner"><div class="container"><p class="eyebrow">Inicio › ${title}</p><h1>${title}</h1><p>${subtitle}</p></div></div>`}
function summary(){const items=cartEntries();return `<aside class="panel"><h2>Resumen del pedido</h2><p class="subtitle">${items.reduce((s,r)=>s+r.qty,0)} productos</p>${items.map(({p,qty})=>`<div class="summary-item"><img src="${img(p)}" alt=""><div><h3>${p.name}</h3><small>Cantidad: ${qty}</small></div><span>${fmt(p.price*qty)}</span></div>`).join('')}<div class="totals"><div class="total-line"><span>Subtotal</span><span>${fmt(subtotal())}</span></div><div class="total-line"><span>Envío ${delivery==='recojo'?'(recojo de prueba)':`(zona: ${DELIVERY_ZONES[zone].name})`}</span><span>${fmt(shipping())}</span></div><div class="total-line grand"><strong>Total</strong><strong>${fmt(subtotal()+shipping())}</strong></div></div><p class="disclaimer">Precios referenciales para esta demostración. No hay cobro real.</p></aside>`}
function cartPage(){const entries=cartEntries();return `${banner('Carrito de compra','Revisa los productos que has elegido antes de continuar.')}${entries.length?`<div class="container two-col"><div class="panel"><h2>Tu carrito (${entries.reduce((s,r)=>s+r.qty,0)})</h2>${entries.map(({p,qty})=>`<article class="cart-item"><img src="${img(p)}" alt=""><div><h3><a href="#producto/${p.id}">${p.name}</a></h3><small>${CATS[p.cat]}</small><div class="item-controls"><div class="counter"><button type="button" data-change="${p.id}" data-delta="-1" aria-label="Reducir cantidad de ${p.name}">−</button><span>${qty}</span><button type="button" data-change="${p.id}" data-delta="1" aria-label="Aumentar cantidad de ${p.name}">+</button></div><button class="text-btn" data-remove="${p.id}">Eliminar</button></div></div><strong>${fmt(p.price*qty)}</strong></article>`).join('')}<a class="btn secondary" href="#catalogo">← Seguir comprando</a></div><div>${summary()}<a class="btn w-full" href="#envio">CONTINUAR COMPRA →</a></div></div>`:`<div class="container empty"><h2>Tu carrito está vacío</h2><p>Explora los diez productos conceptuales de SERENA.</p><a class="btn" href="#catalogo">Ver productos →</a></div><div style="height:60px"></div>`}`}
const progress=step=>`<div class="progress">${[['Carrito de compra',1],['Datos de envío',2],['Método de pago',3],['Confirmación',4]].map(([label,n])=>`<span class="${step>=n?'done':''}">${step>n?'✓':n} ${label}</span>`).join('')}</div>`;
function shippingPage(){if(!cartEntries().length)return cartPage();return `${progress(2)}${banner('Datos de envío','Completa datos de ejemplo para recorrer la compra simulada.') }<div class="container two-col"><section class="panel"><h2>Información de contacto y envío</h2><p class="subtitle">El formulario usa datos ficticios precargados para la demostración.</p><form id="shippingForm"><div class="field-grid"><label class="field">Nombre de ejemplo<input value="Cliente de prueba" readonly></label><label class="field">Correo de prueba<input value="cliente@ejemplo.test" readonly></label><label class="field">Zona de entrega (simulada)<select name="zone" id="deliveryZone">${Object.entries(DELIVERY_ZONES).map(([key,info])=>`<option value="${key}" ${zone===key?'selected':''}>${info.name} — ${fmt(info.fee)}</option>`).join('')}</select></label><label class="field">Ciudad o distrito de ejemplo<input value="Distrito de prueba" readonly></label><label class="field">Dirección ficticia<input value="Calle de ejemplo 123" readonly></label><label class="field field-full">Referencia ficticia<textarea readonly>Referencia de prueba</textarea></label></div><p class="note" id="deliveryEstimate" aria-live="polite"><strong>Cotización demostrativa:</strong> ${DELIVERY_ZONES[zone].name} · Envío ${fmt(DELIVERY_ZONES[zone].fee)}. Valores ficticios para clase, sin disponibilidad logística real.</p><h3>Método de entrega</h3><label class="delivery-option"><input type="radio" name="delivery" value="envio" ${delivery==='envio'?'checked':''}><span><strong>Envío estándar</strong><br><small>Tarifa según zona elegida: ${fmt(DELIVERY_ZONES[zone].fee)}</small></span></label><label class="delivery-option"><input type="radio" name="delivery" value="recojo" ${delivery==='recojo'?'checked':''}><span><strong>Recojo en punto (simulado)</strong><br><small>Tarifa de ejemplo: gratis</small></span></label><label class="checkline"><input type="checkbox" name="promo" ${promo?'checked':''}><span>Me interesaría recibir información y promociones de SERENA (solo demostración).</span></label><div class="checkout-actions"><a class="btn secondary" href="#carrito">← Volver al carrito</a><button class="btn" type="submit">Continuar al pago →</button></div></form></section>${summary()}</div>`}
function paymentPage(){if(!cartEntries().length)return cartPage();if(!shippingComplete){location.replace('#envio');return shippingPage()}return `${progress(3)}<div class="container two-col"><section class="panel"><p class="eyebrow">Checkout de demostración</p><h1>Método de pago</h1><p>Selecciona cómo pagarías. <strong>No ingreses datos bancarios: no se procesará ningún pago.</strong></p><form id="paymentForm"><div class="payment-options"><label class="payment-option"><input type="radio" name="payment" value="Tarjeta (simulación)" checked><span><strong>Tarjeta de crédito o débito</strong><br><small>Visa / Mastercard · Demostración sin número de tarjeta</small></span></label><label class="payment-option"><input type="radio" name="payment" value="Yape (simulación)"><span><strong>Yape</strong><br><small>Simulación, sin código QR ni transferencia</small></span></label><label class="payment-option"><input type="radio" name="payment" value="Plin (simulación)"><span><strong>Plin</strong><br><small>Simulación, sin transferencia</small></span></label><label class="payment-option"><input type="radio" name="payment" value="Transferencia (simulación)"><span><strong>Transferencia bancaria</strong><br><small>Simulación sin cuenta bancaria</small></span></label></div><p class="note">Esta pantalla solo simula el flujo de compra requerido para el MVP de clase. No se genera orden comercial ni se envía correo.</p><div class="checkout-actions"><a class="btn secondary" href="#envio">← Volver</a><button type="submit" class="btn">CONFIRMAR PEDIDO DE PRUEBA →</button></div></form></section>${summary()}</div>`}
function successPage(){if(!lastOrder)return `<div class="container empty"><h2>Sin pedido de demostración</h2><p>Completa una compra de prueba para ver esta pantalla.</p><a href="#catalogo" class="btn">Ver catálogo</a></div>`;return `${progress(4)}<div class="container two-col"><section class="panel success"><span class="success-mark">✓</span><h1>¡Compra de prueba completada!</h1><h2>Gracias por explorar SERENA.</h2><p>Tu recorrido por la tienda de demostración ha finalizado.</p><p class="note"><strong>No es un pedido real.</strong> No se cobró dinero, no se envió un correo y no se realizará ninguna entrega.</p><p>Referencia de demostración: <strong>${escapeHTML(lastOrder.number)}</strong></p><p>Método seleccionado: ${escapeHTML(lastOrder.payment)}</p><a class="btn" href="#catalogo">SEGUIR EXPLORANDO →</a></section><aside class="panel"><h2>Resumen de la simulación</h2>${lastOrder.items.map(({name,quantity,price})=>`<div class="total-line"><span>${escapeHTML(name)} × ${quantity}</span><span>${fmt(price*quantity)}</span></div>`).join('')}<div class="totals"><div class="total-line"><span>Subtotal</span><span>${fmt(lastOrder.total-lastOrder.shipping)}</span></div><div class="total-line"><span>Envío simulado (${escapeHTML(lastOrder.zone||'zona de prueba')})</span><span>${fmt(lastOrder.shipping)}</span></div><div class="total-line grand"><strong>Total simulado</strong><strong>${fmt(lastOrder.total)}</strong></div></div></aside></div>`}
function about(){return `${banner('Conoce SERENA','Belleza de inspiración botánica con una experiencia digital clara y confiable.') }<div class="container section text-section"><h2>¿Qué es SERENA?</h2><p>SERENA es una propuesta académica de e-commerce B2C de maquillaje de inspiración botánica. Integra preparación facial, protección y maquillaje en tres líneas de productos, con información transparente sobre sus características y una experiencia de compra digital sencilla.</p><h2>Nuestra propuesta de valor</h2><p>Ofrecer una colección especializada de diez productos conceptuales, con una identidad visual natural, acompañamiento al cliente y una navegación práctica desde teléfonos móviles.</p><h2>Transparencia primero</h2><p>Antes de comercializar cualquier cosmético será necesario completar las validaciones técnicas y sanitarias pertinentes. Este prototipo no representa una tienda comercial activa.</p></div>`}
function guides(){return `${banner('Guías de belleza','Orientación sencilla para elegir y conocer el maquillaje de SERENA.') }<div class="container section"><div class="guide-grid"><article class="guide"><h3>1. Prepara tu piel</h3><p>Explora el sérum y el protector solar conceptual de nuestra línea de preparación facial.</p><a class="text-btn" href="#catalogo" data-filter="preparacion">Ver preparación →</a></article><article class="guide"><h3>2. Elige tu maquillaje de rostro</h3><p>Compara base, rubor, polvo e iluminador según el acabado que buscas.</p><a class="text-btn" href="#catalogo" data-filter="rostro">Ver maquillaje de rostro →</a></article><article class="guide"><h3>3. Completa tu rutina</h3><p>Descubre sombras, máscara de pestañas, labial y bálsamo.</p><a class="text-btn" href="#catalogo" data-filter="ojos">Ver ojos y labios →</a></article></div><p class="note" style="margin-top:24px">El botón de asesoría prepara un mensaje para compartir mediante WhatsApp, pero aún no existe un número comercial oficial de SERENA. Esta función es una demostración de captación y atención móvil.</p></div>`}
function notFound(){return '<div class="container empty"><h2>Página no encontrada</h2><a class="btn" href="#inicio">Volver al inicio</a></div>'}
function escapeHTML(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(resetScroll = true){const url=(location.hash||'#inicio').slice(1);let html;if(url==='inicio')html=home();else if(url==='catalogo')html=catalog();else if(url.startsWith('producto/'))html=detail(url.split('/')[1]);else if(url==='carrito')html=cartPage();else if(url==='envio')html=shippingPage();else if(url==='pago')html=paymentPage();else if(url==='exito')html=successPage();else if(url==='nosotros')html=about();else if(url==='guias')html=guides();else html=notFound();app.innerHTML=html;document.getElementById('mainNav').classList.remove('open');document.getElementById('menuToggle').setAttribute('aria-expanded','false');if(resetScroll)window.scrollTo({top:0,behavior:'instant'});persist()}
window.addEventListener('hashchange',render);
document.getElementById('menuToggle').addEventListener('click',()=>{const nav=document.getElementById('mainNav');nav.classList.toggle('open');document.getElementById('menuToggle').setAttribute('aria-expanded',String(nav.classList.contains('open')))});
document.getElementById('searchToggle').addEventListener('click',()=>{category='todos';searchQuery='';if(location.hash!=='#catalogo')route('#catalogo');else render();setTimeout(()=>document.getElementById('productSearch')?.focus(),50)});
document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-filter],[data-change],[data-remove],[data-detail-add],[data-buy],#qtyLess,#qtyMore');if(!t)return;if(t.dataset.add){addToCart(t.dataset.add)}else if(t.dataset.filter){category=t.dataset.filter;searchQuery='';if(location.hash!=='#catalogo')route('#catalogo');else render()}else if(t.dataset.change){updateCart(t.dataset.change,Number(t.dataset.delta))}else if(t.dataset.remove){removeCart(t.dataset.remove)}else if(t.id==='qtyLess'||t.id==='qtyMore'){qty=Math.max(1,Math.min(99,qty+(t.id==='qtyMore'?1:-1)));document.getElementById('qtyDisplay').textContent=qty}else if(t.dataset.detailAdd){addToCart(t.dataset.detailAdd,qty)}else if(t.dataset.buy){addToCart(t.dataset.buy,qty);route('#carrito')}});
document.addEventListener('input',e=>{if(e.target.id==='productSearch'){searchQuery=e.target.value;const field=e.target;const start=field.selectionStart;const end=field.selectionEnd;const products=document.querySelector('.products');if(products){const visible=PRODUCTS.filter(p=>(category==='todos'||p.cat===category)&&p.name.toLowerCase().includes(searchQuery.toLowerCase()));products.innerHTML=visible.map(productCard).join('')||'<p>No encontramos productos con ese nombre.</p>';field.setSelectionRange(start,end)}}});
document.addEventListener('change', e => {
  if (e.target.form?.id !== 'shippingForm') return;
  const {name, value, checked} = e.target;
  if (name === 'promo') {
    promo = checked;
    return;
  }
  if (name === 'delivery') delivery = value;
  if (name === 'zone') zone = value;
  render(false);
  document.querySelector(`#shippingForm [name="${name}"]${name === 'delivery' ? ':checked' : ''}`)
    ?.focus({preventScroll:true});
});
document.addEventListener('submit', e => {
  if (e.target.id === 'shippingForm') {
    e.preventDefault();
    if (!cartEntries().length) return;
    shippingComplete = true;
    route('#pago');
  } else if (e.target.id === 'paymentForm') {
    e.preventDefault();
    const entries = cartEntries();
    if (!shippingComplete || !entries.length) return;
    const shippingFee = shipping();
    lastOrder = {
      number: 'DEMO-' + String(Date.now()).slice(-6),
      payment: new FormData(e.target).get('payment'),
      items: entries.map(({p, qty}) => ({name:p.name, quantity:qty, price:p.price})),
      total: subtotal() + shippingFee,
      shipping: shippingFee,
      zone: delivery === 'recojo' ? 'recojo de prueba' : DELIVERY_ZONES[zone].name
    };
    save('sessionStorage', 'serena_last_order', lastOrder);
    cart = {};
    shippingComplete = false;
    promo = false;
    delivery = 'envio';
    zone = 'lima';
    persist();
    route('#exito');
  }
});
const advice=document.getElementById('adviceDialog');
document.getElementById('adviceOpen').addEventListener('click',()=>{advice.hidden=false;document.getElementById('adviceClose').focus()});
function closeAdvice(){advice.hidden=true;document.getElementById('adviceOpen').focus()}
document.getElementById('adviceClose').addEventListener('click',closeAdvice);
advice.addEventListener('click',e=>{if(e.target===advice)closeAdvice()});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!advice.hidden)closeAdvice()});
document.getElementById('copyAdvice').addEventListener('click',()=>{const message='Hola, estoy explorando SERENA y quisiera orientación sobre tonos e ingredientes de un producto.';if(navigator.clipboard?.writeText){navigator.clipboard.writeText(message).then(()=>toast('Consulta copiada')).catch(()=>toast('Puedes seleccionar y copiar el texto visible'))}else toast('Selecciona y copia el texto visible')});
render();
