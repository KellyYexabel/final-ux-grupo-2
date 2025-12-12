document.addEventListener('DOMContentLoaded', () => {
    cargarHistorial();
    actualizarContadorCarrito();
});

let pedidoSeleccionado = null;

function actualizarContadorCarrito() {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    const badge = document.getElementById('contador-carrito');
    if(carrito.length > 0) {
        badge.innerText = carrito.length;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function cargarHistorial() {
    const contenedor = document.getElementById('lista-historial');
    
    let historial = JSON.parse(localStorage.getItem('historialPedidos')) || [];

    contenedor.innerHTML = '';
    

    if (historial.length === 0) {
        contenedor.innerHTML = `
            <div class="pedido-vacio">
                <i class="fas fa-shopping-bag"></i>
                <p>Aún no tienes pedidos registrados.</p>
                <button class="btn-repetir" style="width: auto; padding: 10px 20px;" onclick="window.location.href='../html/index.html'">
                    Empezar a comprar
                </button>
            </div>
        `;

        document.getElementById('mensaje-vacio').style.display = 'none'; 
        document.getElementById('detalle-panel').style.display = 'none';
        
        const estiloVacio = document.createElement('style');
        estiloVacio.innerHTML = `
            .pedido-vacio { text-align: center; padding: 40px; background: white; border-radius: 10px; color: #666; }
            .pedido-vacio i { font-size: 40px; margin-bottom: 15px; color: #ccc; display: block; }
        `;
        document.head.appendChild(estiloVacio);
        
        return;
    }

    historial.forEach((pedido, index) => {
        const div = document.createElement('div');
        div.className = 'pedido-item';
        div.onclick = () => verDetalle(index);
        
        let estadoClass = "badge-estado-sm";
        if(pedido.estado === "Entregado") estadoClass += " entregado";
        
        div.innerHTML = `
            <div class="pedido-header-card">
                <span class="pedido-codigo">Pedido #${pedido.codigo}</span>
                <i class="fas fa-chevron-right" style="color: #999; font-size: 12px;"></i>
            </div>
            <p class="pedido-fecha">${pedido.fecha}</p>
            <span class="${estadoClass}">${pedido.estado}</span>
            <span class="pedido-total">S/ ${pedido.total.toFixed(2)}</span>
        `;
        contenedor.appendChild(div);
    });
}

function verDetalle(index) {
    const historial = JSON.parse(localStorage.getItem('historialPedidos'));
    const pedido = historial[index];
    pedidoSeleccionado = pedido;

    document.querySelectorAll('.pedido-item').forEach(el => el.classList.remove('activo'));
    document.querySelectorAll('.pedido-item')[index].classList.add('activo');

    document.getElementById('mensaje-vacio').style.display = 'none';
    document.getElementById('detalle-panel').style.display = 'block';

    document.getElementById('det-codigo').innerText = `Pedido #${pedido.codigo}`;
    document.getElementById('det-fecha').innerText = pedido.fecha;
    
    const estadoEl = document.getElementById('det-estado');
    if (pedido.estado === "Entregado") {
        estadoEl.className = "estado-badge entregado";
        estadoEl.innerHTML = '<i class="fas fa-check"></i> Pedido entregado';
    } else {
        estadoEl.className = "estado-badge"; 
        estadoEl.innerHTML = '<i class="fas fa-clock"></i> En proceso';
    }

    document.getElementById('det-tipo').innerText = "Envío a domicilio"; 
    document.getElementById('det-pago').innerText = pedido.pago;
    document.getElementById('det-cantidad').innerText = pedido.items ? pedido.items.length : 0;

    const containerItems = document.getElementById('det-items-container');
    containerItems.innerHTML = '';
    
    if (pedido.items && pedido.items.length > 0) {
        pedido.items.forEach(item => {
            const row = `
                <div class="item-detalle">
                    <div style="display:flex; align-items:center;">
                        <img src="${item.imagen || '../img/1.jpg'}" alt="prod">
                        <div>
                            <span class="item-nombre" style="display:block;">${item.nombre}</span>
                            <span style="font-size: 11px; color: #666;">Cant: ${item.cantidad}</span>
                        </div>
                    </div>
                    <span>S/ ${(item.precio * item.cantidad).toFixed(2)}</span>
                </div>
            `;
            containerItems.innerHTML += row;
        });
    }
}

function repetirPedidoActual() {
    if (!pedidoSeleccionado) return;

    let carritoActual = JSON.parse(localStorage.getItem('carrito')) || [];
    
    pedidoSeleccionado.items.forEach(itemPed => {
        const existente = carritoActual.find(p => p.nombre === itemPed.nombre);
        if (existente) {
            existente.cantidad += itemPed.cantidad;
        } else {
            carritoActual.push({
                nombre: itemPed.nombre,
                precio: itemPed.precio,
                imagen: itemPed.imagen,
                cantidad: itemPed.cantidad
            });
        }
    });

    localStorage.setItem('carrito', JSON.stringify(carritoActual));
    actualizarContadorCarrito();

    const toast = document.getElementById('toast-repetir');
    if(toast) {
        toast.style.display = 'flex';
        void toast.offsetWidth; 
        toast.classList.add('mostrar');

        setTimeout(() => {
            toast.classList.remove('mostrar');
            setTimeout(() => { 
                toast.style.display = 'none'; 
                window.location.href = '../html/carrito.html';
            }, 400);
        }, 1500);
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
});
