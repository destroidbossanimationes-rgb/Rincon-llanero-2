let miMenu = JSON.parse(localStorage.getItem('miMenu')) || [];
let categorias = JSON.parse(localStorage.getItem('categorias')) || ["Todas", "Parrillas", "Bebidas"];
let config = JSON.parse(localStorage.getItem('configRest')) || { n: "El Hato", t: 37.50, w: "584120000000", fb: "", ig: "", tk: "" };
let usuarioActivo = JSON.parse(localStorage.getItem('userRest')) || null;
let carrito = [];
let categoriaActual = "Todas";
let captchaRes = 0;

function sonar() { document.getElementById('sonido-click').play(); }

function filtrarTodo() {
    const busqueda = document.getElementById('buscar-cliente').value.toLowerCase();
    const cont = document.getElementById('menu-cliente');
    cont.innerHTML = '';
    const filtrados = miMenu.filter(p => p.nombre.toLowerCase().includes(busqueda) && (categoriaActual === "Todas" || p.cat === categoriaActual));
    filtrados.forEach((p) => {
        const idx = miMenu.indexOf(p);
        const usd = (p.precioBs / config.t).toFixed(2);
        let accion = usuarioActivo 
            ? `<button onclick="cargarParaEditar(${idx})" style="background:#2196f3; color:white; padding:8px; border-radius:8px; width:100%; border:none; cursor:pointer;">EDITAR</button>`
            : `<button onclick="agregarAlCarrito(${idx})" class="btn-llanero" style="padding:10px; font-size:1rem;">AÑADIR 🛒</button>`;
        cont.innerHTML += `<div class="card"><img src="${p.img || ''}"><div class="card-body"><h4>${p.nombre}</h4><span style="font-size:1.3rem; font-weight:bold;">Bs. ${p.precioBs}</span><p style="color:green; margin:5px 0;">$ ${usd} USD</p>${accion}</div></div>`;
    });
}

function mostrarMenuAdmin() {
    const busqueda = document.getElementById('buscar-admin').value.toLowerCase();
    const lista = document.getElementById('lista-productos-admin');
    lista.innerHTML = '';
    miMenu.filter(p => p.nombre.toLowerCase().includes(busqueda)).forEach((p) => {
        const idx = miMenu.indexOf(p);
        lista.innerHTML += `<div style="background:white; padding:10px; margin-bottom:8px; display:flex; justify-content:space-between; border-radius:10px; color:black;"><span>${p.nombre}</span><div><button onclick="cargarParaEditar(${idx})" style="background:blue; color:white; border:none; padding:5px; border-radius:5px; margin-right:5px;">E</button><button onclick="borrarPlato(${idx})" style="background:red; color:white; border:none; padding:5px; border-radius:5px;">X</button></div></div>`;
    });
}

function registrarUsuario() {
    if (document.getElementById('reg-master-key').value !== "madielomar19") return alert("Llave incorrecta.");
    const u = document.getElementById('reg-user').value, e = document.getElementById('reg-email').value, p = document.getElementById('reg-pass').value;
    if(!u || !e || !p) return alert("Faltan datos.");
    localStorage.setItem('adminCreds', JSON.stringify({user:u, email:e, pass:p}));
    alert("¡Dueño registrado!"); toggleAuth(false);
}

function iniciarSesion() {
    const id = document.getElementById('login-id').value, ps = document.getElementById('login-pass').value, cap = parseInt(document.getElementById('captcha-respuesta').value);
    const creds = JSON.parse(localStorage.getItem('adminCreds'));
    if(creds && (id===creds.user || id===creds.email) && ps===creds.pass && cap === captchaRes) {
        usuarioActivo = {login:true}; localStorage.setItem('userRest', JSON.stringify(usuarioActivo)); location.reload();
    } else { alert("Datos incorrectos."); }
}

function guardarConfiguracion() {
    config.n = document.getElementById('conf-nombre').value; config.w = document.getElementById('conf-whatsapp').value;
    config.t = document.getElementById('conf-tasa').value; config.fb = document.getElementById('conf-fb').value;
    config.ig = document.getElementById('conf-ig').value; config.tk = document.getElementById('conf-tk').value;
    localStorage.setItem('configRest', JSON.stringify(config)); location.reload();
}

function guardarPlato() {
    const n = document.getElementById('plato-nombre').value, c = document.getElementById('plato-categoria').value, p = document.getElementById('plato-precio').value, f = document.getElementById('plato-foto').files[0], idx = parseInt(document.getElementById('edit-index').value);
    const cb = (img) => {
        const obj = { nombre: n, cat: c, precioBs: p, img: img || (idx !== -1 ? miMenu[idx].img : '') };
        if(idx === -1) miMenu.push(obj); else miMenu[idx] = obj;
        localStorage.setItem('miMenu', JSON.stringify(miMenu)); location.reload();
    };
    if(f) { const r = new FileReader(); r.onload=(e)=>cb(e.target.result); r.readAsDataURL(f); } else { cb(); }
}

function cargarParaEditar(i) {
    const p = miMenu[i]; document.getElementById('plato-nombre').value = p.nombre; document.getElementById('plato-precio').value = p.precioBs;
    document.getElementById('plato-categoria').value = p.cat; document.getElementById('edit-index').value = i;
    irAlPanel(); switchTab({currentTarget: document.querySelectorAll('.nav-tab')[1]}, 'tab-comidas');
}

function agregarAlCarrito(idx) { sonar(); carrito.push(miMenu[idx]); document.getElementById('cart-count').innerText = carrito.length; }

function enviarWhatsApp() {
    let m = `*PEDIDO: ${config.n.toUpperCase()}*\n`;
    carrito.forEach(i => m += `- ${i.nombre} (Bs. ${i.precioBs})\n`);
    window.open(`https://wa.me/${config.w}?text=${encodeURIComponent(m)}`);
}

window.onload = () => {
    document.getElementById('display-nombre-rest').innerText = config.n;
    document.getElementById('valor-tasa').innerText = `Tasa: ${config.t} Bs.`;
    document.getElementById('conf-nombre').value = config.n; document.getElementById('conf-whatsapp').value = config.w;
    document.getElementById('conf-tasa').value = config.t; document.getElementById('conf-fb').value = config.fb;
    document.getElementById('conf-ig').value = config.ig; document.getElementById('conf-tk').value = config.tk;
    document.getElementById('plato-categoria').innerHTML = categorias.filter(c=>c!=="Todas").map(c=>`<option value="${c}">${c}</option>`).join('');
    if(config.fb) { document.getElementById('link-facebook').href = config.fb; document.getElementById('link-facebook').style.display = 'flex'; }
    if(config.ig) { document.getElementById('link-instagram').href = config.ig; document.getElementById('link-instagram').style.display = 'flex'; }
    if(config.tk) { document.getElementById('link-tiktok').href = config.tk; document.getElementById('link-tiktok').style.display = 'flex'; }
    document.getElementById('lista-categorias-admin').innerHTML = categorias.filter(c=>c!=="Todas").map(c=>`<div style="display:flex; justify-content:space-between; background:white; padding:10px; margin-bottom:5px; border-radius:10px; color:black;"><b>${c}</b><button onclick="eliminarCat('${c}')" style="background:red; color:white; border:none; padding:5px; border-radius:5px;">X</button></div>`).join('');
    renderTabs(); filtrarTodo(); mostrarMenuAdmin();
};

function renderTabs() { document.getElementById('categorias-bar').innerHTML = categorias.map(c=>`<button class="tab-btn ${categoriaActual===c?'active':''}" onclick="filtrar('${c}')">${c}</button>`).join(''); }
function filtrar(c) { categoriaActual = c; renderTabs(); filtrarTodo(); }
function generarCaptcha() { let a = Math.floor(Math.random()*10), b = Math.floor(Math.random()*10); captchaRes = a+b; document.getElementById('captcha-pregunta').innerText = `${a} + ${b}`; }
function abrirLogin() { document.getElementById('modal-login').style.display='block'; if(!usuarioActivo) generarCaptcha(); else { document.getElementById('auth-login-view').style.display='none'; document.getElementById('auth-logged-in').style.display='block'; } }
function cerrarModal(id) { document.getElementById(id).style.display='none'; }
function irAlPanel() { document.getElementById('admin-panel').style.display='block'; }
function cerrarAdmin() { document.getElementById('admin-panel').style.display='none'; }
function cerrarSesion() { localStorage.removeItem('userRest'); location.reload(); }
function toggleAuth(reg) { document.getElementById('auth-login-view').style.display=reg?'none':'block'; document.getElementById('auth-register-view').style.display=reg?'block':'none'; }
function switchTab(e, id) { document.querySelectorAll('.admin-section').forEach(s=>s.style.display='none'); document.querySelectorAll('.nav-tab').forEach(t=>t.classList.remove('active')); document.getElementById(id).style.display='block'; e.currentTarget.classList.add('active'); }
function agregarCategoria() { const c = document.getElementById('nueva-cat-nombre').value; if(c) { categorias.push(c); localStorage.setItem('categorias', JSON.stringify(categorias)); location.reload(); } }
function eliminarCat(c) { if(confirm("¿Borrar?")) { categorias = categorias.filter(i=>i!==c); localStorage.setItem('categorias', JSON.stringify(categorias)); location.reload(); } }
function borrarPlato(i) { if(confirm("¿Eliminar?")) { miMenu.splice(i,1); localStorage.setItem('miMenu', JSON.stringify(miMenu)); location.reload(); } }
function abrirCarrito() { const l = document.getElementById('lista-carrito'); l.innerHTML = ''; let t = 0; carrito.forEach(i => { t += parseFloat(i.precioBs); l.innerHTML += `<p>• ${i.nombre}: Bs. ${i.precioBs}</p>`; }); document.getElementById('total-carrito-area').innerText = `TOTAL: Bs. ${t.toFixed(2)}`; document.getElementById('modal-carrito').style.display='block'; }