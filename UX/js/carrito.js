let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
let costoEnvio = 10.00;
let descuentoAplicado = 0;

document.addEventListener('DOMContentLoaded', () => {
    renderizarCarrito();
});

function renderizarCarrito() {
    const contenedor = document.getElementById('lista-carrito');
    const totalHeader = document.getElementById('total-items-header');
    
    if (carrito.length === 0) {
        contenedor.innerHTML = "<p>Tu carrito está vacío.</p>";
        actualizarTotales();
        return;
    }

    contenedor.innerHTML = '';
    carrito.forEach((prod, index) => {
        const html = `
            <div class="item-card">
                <img src="${prod.imagen}" alt="${prod.nombre}" class="item-img">
                <div class="item-info">
                    <h3>${prod.nombre}</h3>
                    <div class="item-controles">
                        <button class="btn-qty" onclick="cambiarCantidad(${index}, -1)">-</button>
                        <span class="qty">${prod.cantidad}</span>
                        <button class="btn-qty" onclick="cambiarCantidad(${index}, 1)">+</button>
                        <button class="btn-eliminar" onclick="eliminarItem(${index})"><i class="far fa-trash-alt"></i></button>
                    </div>
                </div>
                <div class="item-precios">
                    <p class="precio-online">S/ ${(prod.precio * prod.cantidad).toFixed(2)}</p>
                </div>
            </div>
        `;
        contenedor.innerHTML += html;
    });
    totalHeader.innerText = carrito.length;
    actualizarTotales();
}

function cambiarCantidad(index, delta) {
    if (carrito[index].cantidad + delta > 0) {
        carrito[index].cantidad += delta;
        localStorage.setItem('carrito', JSON.stringify(carrito));
        renderizarCarrito();
    }
}

function eliminarItem(index) {
    carrito.splice(index, 1);
    localStorage.setItem('carrito', JSON.stringify(carrito));
    renderizarCarrito();
}

function actualizarTotales() {
    let subtotal = carrito.reduce((sum, prod) => sum + (prod.precio * prod.cantidad), 0);
    let descuentoMonto = subtotal * descuentoAplicado;
    let total = subtotal + costoEnvio - descuentoMonto;

    document.getElementById('subtotal-precio').innerText = `S/ ${subtotal.toFixed(2)}`;
    document.getElementById('costo-envio').innerText = costoEnvio === 0 ? "Gratis" : `S/ ${costoEnvio.toFixed(2)}`;
    
    if (descuentoAplicado > 0) {
        document.getElementById('fila-descuento').style.display = 'flex';
        document.getElementById('monto-descuento').innerText = `- S/ ${descuentoMonto.toFixed(2)}`;
    }

    document.getElementById('total-precio').innerText = `S/ ${total.toFixed(2)}`;
    document.getElementById('total-checkout').innerText = `S/ ${total.toFixed(2)}`;
}

function aplicarCupon() {
    const input = document.getElementById('input-cupon');
    const msg = document.getElementById('msg-cupon');
    
    if (input.value.toUpperCase() === "BOTICAS") {
        descuentoAplicado = 0.20;
        msg.style.color = "green";
        msg.innerText = "¡Cupón aplicado correctamente!";
        actualizarTotales();
    } else {
        descuentoAplicado = 0;
        msg.style.color = "red";
        msg.innerText = "Cupón inválido";
        document.getElementById('fila-descuento').style.display = 'none';
        actualizarTotales();
    }
}

function iniciarCheckout() {
    if(carrito.length === 0) return alert("Agrega productos primero");
    document.getElementById('vista-carrito').style.display = 'none';
    document.getElementById('vista-checkout').style.display = 'block';
    window.scrollTo(0,0);
}

function volverAlCarrito() {
    document.getElementById('vista-checkout').style.display = 'none';
    document.getElementById('vista-carrito').style.display = 'block';
}

function irAPaso(paso) {
    document.querySelectorAll('.step-content').forEach(el => el.style.display = 'none');
    document.getElementById(`step-${paso}`).style.display = 'block';
    for(let i=1; i<=3; i++) {
        const el = document.getElementById(`progress-${i}`);
        if(i <= paso) el.classList.add('active');
        else el.classList.remove('active');
    }
}

function validarIdentificacion() {
    const dni = document.getElementById('dni-cliente').value;
    if (dni.length !== 8) return alert("El DNI debe tener 8 dígitos exactos.");
    irAPaso(2);
}

function seleccionarEnvio(tipo) {
    document.querySelectorAll('.delivery-card').forEach(c => c.classList.remove('selected'));
    document.getElementById(`card-${tipo}`).classList.add('selected');
    if (tipo === 'domicilio') {
        document.getElementById('seccion-domicilio').style.display = 'block';
        document.getElementById('seccion-tienda').style.display = 'none';
        costoEnvio = 10.00;
    } else {
        document.getElementById('seccion-domicilio').style.display = 'none';
        document.getElementById('seccion-tienda').style.display = 'block';
        costoEnvio = 0.00;
    }
    actualizarTotales();
}

function mostrarFormDireccion() { document.getElementById('form-direccion').style.display = 'block'; }
function toggleOtraPersona(mostrar) { document.getElementById('campos-otra-persona').style.display = mostrar ? 'block' : 'none'; }
function toggleFactura(esFactura) { document.getElementById('campo-ruc').style.display = esFactura ? 'block' : 'none'; }

function procesarPago() {
    const metodo = document.querySelector('input[name="pago"]:checked').value;
    const esFactura = document.querySelector('input[name="factura"]:checked').value === 'factura';
    
    if (esFactura) {
        const ruc = document.getElementById('ruc-input').value;
        if (ruc.length !== 11) return alert("El RUC debe tener 11 dígitos exactos.");
    }

    if (metodo === 'yape') {
        document.getElementById('monto-yape').innerText = document.getElementById('total-checkout').innerText;
        document.getElementById('modal-yape').style.display = 'flex';
    } else if (metodo === 'efectivo') {
        document.getElementById('modal-efectivo').style.display = 'flex';
    } else {
        document.getElementById('modal-tarjeta').style.display = 'flex';
    }
}

function cerrarModal(id) { document.getElementById(id).style.display = 'none'; }

function finalizarCompra() {
    cerrarModal('modal-tarjeta');
    cerrarModal('modal-yape');
    cerrarModal('modal-efectivo');
    
    const now = new Date();
    const dia = String(now.getDate()).padStart(2, '0');
    const mes = String(now.getMonth()+1).padStart(2, '0');
    const anio = String(now.getFullYear()).slice(-2);
    const hora = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const rand = Math.floor(Math.random() * 90 + 10);
    const codigo = `${dia}${mes}${anio}${hora}${min}${rand}`;
    
    const totalTexto = document.getElementById('total-checkout').innerText;
    const totalValor = parseFloat(totalTexto.replace('S/', '').trim());
    const metodoPago = document.querySelector('input[name="pago"]:checked').parentElement.innerText.trim();

    const nuevoPedido = {
        codigo: codigo,
        fecha: `${dia}/${mes}/20${anio}`,
        total: totalValor,
        estado: "En preparación",
        pago: metodoPago,
        items: carrito
    };

    let historial = JSON.parse(localStorage.getItem('historialPedidos')) || [];
    historial.unshift(nuevoPedido);
    localStorage.setItem('historialPedidos', JSON.stringify(historial));

    localStorage.removeItem('carrito');
    carrito = [];

    document.getElementById('pantalla-exito').style.display = 'flex';
    document.getElementById('codigo-pedido').innerText = `N° DE PEDIDO: ${codigo}`;
}