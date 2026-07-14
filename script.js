document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('toolForm');
    const listaContenedor = document.getElementById('lista-herramientas');
    const tablaBody = document.querySelector('#tablaHistorial tbody');
    const filaVacia = document.getElementById('fila-vacia');
    
    const qrContenedor = document.getElementById('qrcode');
    const qrInfoTexto = document.getElementById('qr-info');
    
    const btnDesmarcarTodas = document.getElementById('btn-desmarcar-todas');
    const btnExcel = document.getElementById('btn-excel');
    const btnLimpiarTabla = document.getElementById('btn-limpiar-tabla');

    // Intentar cargar datos guardados del navegador, si no hay, iniciar vacío
    let baseDatosDelDia = JSON.parse(localStorage.getItem('inventarioAlmacenDia')) || [];

    // ==========================================
    // CATÁLOGO ACTUALIZADO DESDE LAS HOJAS IMPRESAS
    // ==========================================
    const electricas = [
        "Sierra Circular", 
        "Caladora", 
        "Router de Palma", 
        "Compresor 12 L", 
        "Clavadora Calibre 18", 
        "Clavadora Calibre 23", 
        "Soplador", 
        "Llave de Impacto Inalambrico", 
        "Rotomartillo Inalambrico",
        "Baterias Dewalt 20ah",
        "Cargador Dewalt",
        "Manguera",
        "Extension 6m"
    ];

    const manuales = [
        "Estuche de puntas",
        "Estuche de Brocas",
        "Juego de Dados",
        "Juego de Brocas de Paleta",
        "Juego de Puntas Phillips 4\"",
        "Brocas con Avellanador No 8",
        "Fresa Router 1/4",
        "Mandril para Broca Sierra",
        "Broca Sierra de 2 1/8",
        "Broca Escalonada",
        "Broca Frostner",
        "Brocas de concreto 1/4",
        "Juego de sierras para Caladora",
        "Martillo",
        "Martillo de Goma",
        "Pinza de Electricista",
        "Calafateadora",
        "Mango de Acetato",
        "Perica",
        "Escofina",
        "Garlopa",
        "Arco y Segueta",
        "Prensas Rapidas",
        "Nivel 48\"",
        "Nivel 18\"",
        "Escuadra de combinacion 6\"",
        "Escuadra de combinacion 16\"",
        "Escuadra de aluminio Chica",
        "Cunas",
        "Cincel",
        "Formon 1\"",
        "Formon 1/4\"",
        "Cutter",
        "Pad de Lija",
        "Perfilador Raspador"
    ];

    function appendCategoria(titulo, herramientas) {
        const divTitulo = document.createElement('div');
        divTitulo.className = "categoria-titulo";
        divTitulo.innerText = titulo;
        listaContenedor.appendChild(divTitulo);

        herramientas.forEach(h => {
            const divFila = document.createElement('div');
            divFila.className = "fila-herramienta";

            divFila.innerHTML = `
                <label class="chk-label">
                    <input type="checkbox" value="${h}"> ${h}
                </label>
                <select class="select-estado-mini">
                    <option value="Asignacion Regular">Asignacion Regular 📋</option>
                    <option value="Agregar al Almacen">Agregar Stock Nuevo ➕</option>
                    <option value="Devolucion">Devolucion ✔️</option>
                    <option value="Danado">Danado ❌</option>
                    <option value="En Mantenimiento">En Mantenimiento 🔧</option>
                    <option value="Cambio / Reemplazo">Cambio 🔄</option>
                    <option value="Faltante / Extraviado">Faltante 🔍</option>
                </select>
            `;
            listaContenedor.appendChild(divFila);
        });
    }

    // Ejecución directa al cargar la página
    if(listaContenedor) {
        appendCategoria("⚡ Herramienta Electrica y Neumatica", electricas);
        appendCategoria("🛠️ Herramienta Manual", manuales);
    }

    // Renderizar la tabla visual por si había datos guardados en LocalStorage
    actualizarTablaVisual();

    btnDesmarcarTodas.addEventListener('click', () => {
        document.querySelectorAll('#lista-herramientas input[type="checkbox"]').forEach(chk => chk.checked = false);
        document.querySelectorAll('.select-estado-mini').forEach(sel => sel.value = "Asignacion Regular");
    });

    // ==========================================
    // PROCESAR FORMULARIO Y ACUMULAR EN TABLA
    // ==========================================
    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        const trabajador = document.getElementById('trabajador').value;
        const filasHerramientas = document.querySelectorAll('.fila-herramienta');
        let registrosAnadidos = [];
        const fechaActual = new Date().toLocaleDateString('es-ES', {day: '2-digit', month: '2-digit', year: 'numeric'});

        filasHerramientas.forEach(fila => {
            const chk = fila.querySelector('input[type="checkbox"]');
            const selectMovimiento = fila.querySelector('.select-estado-mini');

            if (chk.checked) {
                const registro = {
                    idInterno: Date.now() + Math.random(),
                    fecha: fechaActual,
                    trabajador: trabajador,
                    herramienta: chk.value,
                    movimiento: selectMovimiento.value
                };
                baseDatosDelDia.push(registro);
                registrosAnadidos.push(registro);
            }
        });

        if (registrosAnadidos.length === 0) {
            alert('Por favor, selecciona al menos una herramienta marcando su casilla.');
            return;
        }

        // Guardar la nueva lista extendida en el almacenamiento del navegador
        localStorage.setItem('inventarioAlmacenDia', JSON.stringify(baseDatosDelDia));

        actualizarTablaVisual();
        generarQRUltimoMovimiento(trabajador, registrosAnadidos, fechaActual);
        btnDesmarcarTodas.click();
    });

    function actualizarTablaVisual() {
        if (baseDatosDelDia.length > 0) {
            if (filaVacia) filaVacia.style.display = 'none';
        } else {
            if (filaVacia) filaVacia.style.display = 'table-row';
        }

        const filasActuales = tablaBody.querySelectorAll('tr:not(#fila-vacia)');
        filasActuales.forEach(f => f.remove());

        baseDatosDelDia.forEach(reg => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${reg.trabajador}</strong></td>
                <td>${reg.herramienta}</td>
                <td>${reg.movimiento}</td>
                <td><button type="button" class="btn-delete-row" data-id="${reg.idInterno}">✕</button></td>
            `;
            
            tr.querySelector('.btn-delete-row').addEventListener('click', (e) => {
                const idBorrar = parseFloat(e.target.getAttribute('data-id'));
                baseDatosDelDia = baseDatosDelDia.filter(r => r.idInterno !== idBorrar);
                
                localStorage.setItem('inventarioAlmacenDia', JSON.stringify(baseDatosDelDia));
                actualizarTablaVisual();
            });

            tablaBody.appendChild(tr);
        });
    }

    function generarQRUltimoMovimiento(trabajador, items, fecha) {
        const listaTexto = items.map(i => `• ${i.herramienta} [${i.movimiento.split(' ')[0]}]`).join('\n');
        const textoQR = `MOVIMIENTO\nRESPONSABLE: ${trabajador}\nFECHA: ${fecha}\nDETALLE:\n${listaTexto}`;
        const urlQR = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(textoQR)}&ecc=M`;
        qrContenedor.innerHTML = `<img src="${urlQR}" alt="QR" style="border: 1px solid #e2e8f0; padding: 5px; background: white; display: block; margin: 0 auto;"/>`;
        qrInfoTexto.innerHTML = `<strong>Movimiento registrado con éxito</strong><br>Responsable: ${trabajador}<br>Se procesaron ${items.length} herramientas.`;
    }

    // ==========================================
    // EXPORTAR TODO EL HISTORIAL DEL DÍA A EXCEL
    // ==========================================
    btnExcel.addEventListener('click', () => {
        if (baseDatosDelDia.length === 0) {
            alert('La tabla esta vacia. Agrega movimientos primero.');
            return;
        }
        const fechaActual = new Date().toLocaleDateString('es-ES', {day: '2-digit', month: '2-digit', year: 'numeric'});
        const filasExcel = baseDatosDelDia.map(reg => ({
            "Fecha": reg.fecha,
            "Trabajador / Responsable": reg.trabajador,
            "Herramienta": reg.herramienta,
            "Tipo de Movimiento / Situacion": reg.movimiento
        }));

        const hojaTrabajo = XLSX.utils.json_to_sheet(filasExcel);
        const libroTrabajo = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(libroTrabajo, hojaTrabajo, "Bitacora General");
        hojaTrabajo['!cols'] = [{wch: 15}, {wch: 25}, {wch: 35}, {wch: 30}];
        XLSX.writeFile(libroTrabajo, `Bitacora_Almacen_${fechaActual.replace(/\//g, '-')}.xlsx`);
    });

    btnLimpiarTabla.addEventListener('click', () => {
        if (confirm('¿Deseas vaciar por completo la tabla del dia? Se borrara el progreso de LocalStorage.')) {
            baseDatosDelDia = [];
            localStorage.removeItem('inventarioAlmacenDia');
            actualizarTablaVisual();
            qrContenedor.innerHTML = "";
            qrInfoTexto.innerHTML = "";
        }
    });
});