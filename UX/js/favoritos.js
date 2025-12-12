document.addEventListener('DOMContentLoaded', () => {
    renderizarFavoritos();
    actualizarContadorCarrito();
    
    const checks = document.querySelectorAll('.filtro-check');
    checks.forEach(check => {
        check.addEventListener('change', aplicarFiltros);
    });
    
    document.getElementById('buscador-fav').addEventListener('input', aplicarFiltros);
});

function actualizarContadorCarrito() {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const badge = document.getElementById('contador-carrito');
    if(carrito.length > 0) {
        badge.innerText = carrito.length;
        badge.style.display = 'flex';
    }
}

function renderizarFavoritos() {
    const contenedor = document.getElementById('lista-favoritos');
    let favoritos = JSON.parse(localStorage.getItem('listaFavoritos')) || [];

    contenedor.innerHTML = '';

    if (favoritos.length === 0) {
        contenedor.innerHTML = `
            <div style="width: 100%; text-align: center; padding: 50px; color: #777;">
                <i class="far fa-heart" style="font-size: 50px; margin-bottom: 20px; color: #ccc;"></i>
                <p>No tienes productos favoritos aún.</p>
                <button class="btn-agregar" style="width:auto; margin-top:20px; padding: 10px 20px;" onclick="window.location.href='../html/index.html'">Ir a explorar</button>
            </div>
        `;
        return;
    }

    favoritos.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'producto-card';
        card.setAttribute('data-nombre', prod.nombre);
        card.setAttribute('data-marca', prod.marca || '');
        card.setAttribute('data-categoria', prod.categoria || '');
        card.setAttribute('data-tipo', prod.tipo || '');
        card.setAttribute('data-presentacion', prod.presentacion || '');
        card.setAttribute('data-laboratorio', prod.laboratorio || '');

        card.innerHTML = `
            <div class="img-placeholder"><img src="${prod.imagen}" alt="${prod.nombre}"></div>
            <div class="info-prod">
                <h3>${prod.nombre}</h3>
                <p class="detalle">${prod.categoria || 'Producto'}</p>
                <p class="precio">${prod.precio}</p>
                <div class="acciones-bottom">
                    <button class="btn-agregar" onclick="agregarDesdeFavoritos('${prod.nombre}', '${prod.precio}', '${prod.imagen}')">Agregar</button>
                    <button class="btn-fav active" onclick="eliminarDeFavoritos('${prod.id}')"><i class="fas fa-heart"></i></button>
                </div>
            </div>
        `;
        contenedor.appendChild(card);
    });
}

function aplicarFiltros() {
    const textoBusqueda = document.getElementById('buscador-fav').value.toLowerCase();
    const checks = document.querySelectorAll('.filtro-check');
    const tarjetas = document.querySelectorAll('.producto-card');

    const filtrosActivos = {};
    checks.forEach(check => {
        if (check.checked) {
            const tipo = check.dataset.filterType;
            if (!filtrosActivos[tipo]) filtrosActivos[tipo] = [];
            filtrosActivos[tipo].push(check.value.toLowerCase());
        }
    });

    tarjetas.forEach(card => {
        const nombre = card.dataset.nombre.toLowerCase();
        let visible = true;

    
        if (!nombre.includes(textoBusqueda)) visible = false;

        for (const tipo in filtrosActivos) {
            const valoresActivos = filtrosActivos[tipo];
            const valorProd = card.dataset[tipo] ? card.dataset[tipo].toLowerCase() : '';
            
            
            if (valoresActivos.length > 0 && !valoresActivos.includes(valorProd)) {
                visible = false;
            }
        }

        if (visible) card.style.display = 'flex';
        else card.style.display = 'none';
    });
}

window.eliminarDeFavoritos = function(id) {
    let favoritos = JSON.parse(localStorage.getItem('listaFavoritos')) || [];
    favoritos = favoritos.filter(p => p.id !== id);
    localStorage.setItem('listaFavoritos', JSON.stringify(favoritos));
    renderizarFavoritos();
    aplicarFiltros(); 
};

window.agregarDesdeFavoritos = function(nombre, precioTexto, imagen) {
    const precio = parseFloat(precioTexto.replace('S/', '').trim());
    const producto = { nombre, precio, imagen, cantidad: 1 };
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    const existente = carrito.find(p => p.nombre === nombre);
    if(existente) existente.cantidad++; else carrito.push(producto);
    
    localStorage.setItem('carrito', JSON.stringify(carrito));
    localStorage.setItem('carritoCount', carrito.length);
    actualizarContadorCarrito();
    
    const toast = document.getElementById('toast-fav');
    if(toast) {
        toast.style.display = 'flex'; void toast.offsetWidth; toast.classList.add('mostrar');
        setTimeout(() => { toast.classList.remove('mostrar'); setTimeout(() => toast.style.display = 'none', 400); }, 2000);
    }

document.getElementById('btnCategorias').onclick = function() {
  const menu = document.getElementById('menuCategorias');
  menu.style.display = (menu.style.display === 'block') ? 'none' : 'block';
};

window.onclick = function(event) {
  if (!event.target.matches('.dropbtn')) {
    const menu = document.getElementById('menuCategorias');
    if (menu) menu.style.display = 'none';
  }
};    

};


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
});
