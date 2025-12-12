
    // Estado inicial
    let modoOnline = true;

    function alternarModo() {
        modoOnline = !modoOnline; // Invertir estado
        
        const btn = document.getElementById('btn-modo');
        const texto = document.getElementById('texto-modo');
        const icono = document.getElementById('icono-modo');
        const banner = document.getElementById('offline-banner');

        if (modoOnline) {
            // CAMBIAR A ONLINE
            btn.classList.remove('offline');
            btn.classList.add('online');
            texto.innerText = "Online";
            icono.className = "fas fa-wifi";
            
            // Ocultar banner de error
            banner.style.display = 'none';
            console.log("Modo: Conectado a internet");
        } else {
            // CAMBIAR A OFFLINE
            btn.classList.remove('online');
            btn.classList.add('offline');
            texto.innerText = "Offline";
            icono.className = "fas fa-wifi-slash";
            
            // Mostrar banner de error (usando el ID que ya tenías en tu HTML)
            banner.style.display = 'flex'; // O 'block' dependiendo de tu CSS
            banner.style.justifyContent = 'center';
            banner.style.alignItems = 'center';
            banner.style.gap = '10px';
            console.log("Modo: Sin conexión");
        }
    }


document.addEventListener('DOMContentLoaded', () => {

    
 const btn = document.getElementById('btnCategorias');
  const menu = document.getElementById('menuCategorias');

  if (btn && menu) {
    btn.addEventListener('click', () => {
      menu.style.display = (menu.style.display === 'block') ? 'none' : 'block';
    });

    window.addEventListener('click', (event) => {
      if (!event.target.closest('.dropdown')) {
        menu.style.display = 'none';
      }
    });
  }



    

    function restaurarFavoritos() {
        const favoritosGuardados = JSON.parse(localStorage.getItem('listaFavoritos')) || [];
        favoritosGuardados.forEach(fav => {
            const card = document.getElementById(fav.id);
            if (card) {
                const btnFav = card.querySelector('.btn-fav');
                btnFav.classList.add('active');
                btnFav.querySelector('i').classList.replace('far', 'fas');
            }
        });
    }
    restaurarFavoritos();

    function updateBadge() {
        let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
        const badge = document.getElementById('contador-carrito');
        const cantidadTotal = carrito.reduce((acc, item) => acc + item.cantidad, 0); 

        if (cantidadTotal > 0) {
            badge.innerText = cantidadTotal;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none'; 
        }
    }
    updateBadge(); 

    window.agregarAlCarrito = function(btn) {
        const card = btn.closest('.producto-card');
        const producto = {
            nombre: card.dataset.nombre,
            precio: parseFloat(card.querySelector('.precio').innerText.replace('S/', '').trim()),
            imagen: card.querySelector('img').src, 
            cantidad: 1
        };
        
        let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
        const existente = carrito.find(p => p.nombre === producto.nombre);
        
        if (existente) {
            existente.cantidad++;
        } else {
            carrito.push(producto);
        }
        
        localStorage.setItem('carrito', JSON.stringify(carrito));
        
        updateBadge(); 
        
        const badge = document.getElementById('contador-carrito');
        badge.style.transform = 'scale(1.3)';
        setTimeout(() => badge.style.transform = 'scale(1)', 200);
    };

    function mostrarToast(mensaje) {
        const toast = document.getElementById('toast-fav');
        if (toast) {
            toast.innerHTML = `<i class="fas fa-check-circle" style="color: #25D366; font-size: 18px;"></i><span style="margin-left: 5px;">${mensaje}</span><a href="../html/favoritos.html" class="toast-link">mostrar</a>`;
            toast.style.display = 'flex'; void toast.offsetWidth; toast.classList.add('mostrar');
            setTimeout(() => { toast.classList.remove('mostrar'); setTimeout(() => { toast.style.display = 'none'; }, 400); }, 4000);
        }
    }

    window.toggleFavorito = function(btn) {
        const icon = btn.querySelector('i');
        const card = btn.closest('.producto-card');
        
        const productoFav = {
            id: card.id,
            nombre: card.dataset.nombre,
            marca: card.dataset.marca,
            categoria: card.dataset.categoria,
            tipo: card.dataset.tipo,
            presentacion: card.dataset.presentacion,
            laboratorio: card.dataset.laboratorio,
            precio: card.querySelector('.precio').innerText,
            imagen: card.querySelector('img').src 
        };

        let favoritos = JSON.parse(localStorage.getItem('listaFavoritos')) || [];

        if (btn.classList.contains('active')) {
            btn.classList.remove('active');
            icon.classList.replace('fas', 'far');
            favoritos = favoritos.filter(p => p.id !== productoFav.id);
        } else {
            btn.classList.add('active');
            icon.classList.replace('far', 'fas');
            if (!favoritos.some(p => p.id === productoFav.id)) favoritos.push(productoFav);
            mostrarToast("Se agregó a favoritos");
        }
        localStorage.setItem('listaFavoritos', JSON.stringify(favoritos));
    };

    const inputBuscador = document.getElementById('buscador-home');
    const listaResultados = document.getElementById('lista-busqueda');
    const productos = document.querySelectorAll('.producto-card');
    const checksFiltros = document.querySelectorAll('.filtro-check');
    const sidebar = document.querySelector('.filtros-sidebar');
    const containerProductos = document.getElementById('carruselProductos');
    const flechaIzq = document.getElementById('flecha-izq');
    const flechaDer = document.getElementById('flecha-der');

    let historialBusqueda = JSON.parse(localStorage.getItem('historialBusqueda')) || [];
    const sugerenciasDB = ["bloqueador", "crema", "desodorante", "shampoo", "panadol", "vitamina"];

    function guardarHistorial(term) {
        if (!historialBusqueda.includes(term) && term.trim()!=="") {
            historialBusqueda.unshift(term); if(historialBusqueda.length>5) historialBusqueda.pop();
            localStorage.setItem('historialBusqueda', JSON.stringify(historialBusqueda));
        }
    }
    
    function gestionarModoVista(texto) {
        if (texto.length > 0) {
            sidebar.classList.add('activo'); 
            containerProductos.classList.add('grid-mode'); 
            flechaIzq.style.display = 'none'; 
            flechaDer.style.display = 'none';
        } else {
            sidebar.classList.remove('activo'); 
            containerProductos.classList.remove('grid-mode');
            actualizarFlechas();
        }
    }

    function aplicarFiltros() {
        const texto = inputBuscador.value.toLowerCase();
        gestionarModoVista(texto);
        const filtros = {};
        checksFiltros.forEach(ch => {
            if(ch.checked) {
                const t = ch.dataset.filterType;
                if(!filtros[t]) filtros[t]=[];
                filtros[t].push(ch.value.toLowerCase());
            }
        });

        productos.forEach(p => {
            const nom = p.dataset.nombre.toLowerCase();
            let ver = nom.includes(texto);
            for(const t in filtros) {
                const val = p.dataset[t] ? p.dataset[t].toLowerCase() : '';
                if(filtros[t].length>0 && !filtros[t].includes(val)) ver = false;
            }
            if(ver) p.classList.remove('oculto'); else p.classList.add('oculto');
        });
        if(texto.length===0) actualizarFlechas();
    }

    function renderLista(items, esHist) {
        listaResultados.innerHTML='';
        if(items.length>0) {
            if(esHist) listaResultados.innerHTML += '<li class="dropdown-header">Historial</li>';
            listaResultados.style.display='block';
            items.forEach(i => {
                const li = document.createElement('li');
                li.innerHTML = `<i class="fas fa-${esHist?'history':'search'}"></i> ${i}`;
                li.onclick = () => { inputBuscador.value=i; listaResultados.style.display='none'; aplicarFiltros(); guardarHistorial(i); };
                listaResultados.appendChild(li);
            });
        } else listaResultados.style.display='none';
    }

    inputBuscador.addEventListener('focus', ()=> { if(inputBuscador.value==="") renderLista(historialBusqueda, true); });
    inputBuscador.addEventListener('input', ()=> {
        const txt = inputBuscador.value.toLowerCase();
        aplicarFiltros();
        if(txt.length>0) renderLista(sugerenciasDB.filter(s=>s.includes(txt)), false);
        else renderLista(historialBusqueda, true);
    });
    inputBuscador.addEventListener('keypress', (e)=>{ if(e.key==='Enter') { guardarHistorial(inputBuscador.value); listaResultados.style.display='none'; }});
    checksFiltros.forEach(c => c.addEventListener('change', aplicarFiltros));
    document.addEventListener('click', (e)=>{ if(!inputBuscador.contains(e.target) && !listaResultados.contains(e.target)) listaResultados.style.display='none'; });


    const offBan = document.getElementById('offline-banner');
    const modOff = document.getElementById('modal-offline');
    function chkNet() { 
        if(!navigator.onLine) { offBan.style.display='flex'; modOff.style.display='flex'; }
        else { offBan.style.display='none'; modOff.style.display='none'; }
    }
    window.addEventListener('online', chkNet); window.addEventListener('offline', chkNet);
    window.activarModoOffline = function() { modOff.style.display='none'; };

    window.moverCarrusel = function(d) { containerProductos.scrollBy({ left: d*320, behavior: 'smooth' }); }
    function actualizarFlechas() {
        if(containerProductos.classList.contains('grid-mode')) return;
        const ov = containerProductos.scrollWidth > containerProductos.clientWidth;
        if(ov) { flechaIzq.style.display='flex'; flechaDer.style.display='flex'; }
        else { flechaIzq.style.display='none'; flechaDer.style.display='none'; }
    }
    window.addEventListener('load', actualizarFlechas); window.addEventListener('resize', actualizarFlechas);

    const chatB = document.getElementById('chat-box'), chatBd = document.getElementById('chat-mensajes'), chatIn = document.getElementById('chat-input'), chatOp = document.getElementById('chat-opciones');
    function initOp() { chatOp.innerHTML = `<button class="chat-option-btn" onclick="manejarOpcion('A')">A) Pedido</button><button class="chat-option-btn" onclick="manejarOpcion('B')">B) Info</button><button class="chat-option-btn" onclick="manejarOpcion('C')">C) Delivery</button><button class="chat-option-btn" onclick="manejarOpcion('D')">D) Otros</button>`; }
    window.toggleChat = function() { const v = chatB.style.display==='block' || chatB.style.display==='flex'; chatB.style.display = v?'none':'flex'; if(!v && chatOp.children.length===0) initOp(); }
    document.getElementById('open-chat-btn').addEventListener('click', toggleChat); document.getElementById('close-chat-btn').addEventListener('click', toggleChat);
    function addM(t, k) { const d=document.createElement('div'); d.className=`mensaje ${k}`; d.innerHTML=`<p>${t}</p>`; chatBd.insertBefore(d, chatOp); chatBd.scrollTop=chatBd.scrollHeight; }
    window.manejarOpcion = function(o) { addM(o==='A'?'Pedido':o==='B'?'Info':o==='C'?'Delivery':'Otros', 'usuario'); setTimeout(()=>addM('Un asesor responderá.', 'bot'),500); }
    window.enviarMensaje = function() { if(chatIn.value.trim()!==''){ addM(chatIn.value,'usuario'); chatIn.value=''; setTimeout(()=>addM('Gracias.', 'bot'),800); } }
    document.getElementById('send-msg-btn').addEventListener('click', enviarMensaje); chatIn.addEventListener('keypress', (e)=>{if(e.key==='Enter') enviarMensaje()});


});

