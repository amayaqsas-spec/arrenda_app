// =============================================
// MÓDULO DE CONFIGURACIÓN
// =============================================

function resetApp() {
    const confirmMsg = '⚠️ ¿Estás seguro de que quieres reiniciar la app?\n\n' +
        'Se borrarán TODOS los datos:\n' +
        '• Nombre de usuario\n' +
        '• Todas las propiedades\n' +
        '• Todos los pagos registrados\n' +
        '• Todas las averías\n\n' +
        'Esta acción NO se puede deshacer.';

    if (!confirm(confirmMsg)) {
        return;
    }

    try {
        // ===== 1. BORRAR localStorage =====
        localStorage.clear();
        
        // ===== 2. BORRAR sessionStorage =====
        sessionStorage.clear();
        
        // ===== 3. VACIAR VARIABLES GLOBALES =====
        if (window.properties) { window.properties = []; }
        if (window.payments) { window.payments = []; }
        if (window.averias) { window.averias = []; }
        if (window.issuesList) { window.issuesList = []; }
        
        // ===== 4. VACIAR VARIABLES LOCALES =====
        try { properties = []; } catch(e) {}
        try { payments = []; } catch(e) {}
        try { averias = []; } catch(e) {}
        
        // ===== 5. RECARGAR =====
        alert('✅ Todos los datos han sido eliminados.\n\nLa aplicación se reiniciará.');
        
        // Forzar recarga sin caché
        location.reload(true);

    } catch (error) {
        alert('❌ Error al reiniciar: ' + error.message);
        location.reload(true);
    }
}

// =============================================
// EXPORTAR BASE DE DATOS
// =============================================
function exportarDB() {
    try {
        const datos = {
            userName: localStorage.getItem('userName') || '',
            properties: localStorage.getItem('properties') || '[]',
            payments: localStorage.getItem('payments') || '[]',
            averias: localStorage.getItem('averias') || '[]',
            fechaExportacion: new Date().toISOString(),
            version: '1.0'
        };

        const jsonStr = JSON.stringify(datos, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        const fecha = new Date().toLocaleDateString('es-MX').replace(/\//g, '-');
        a.download = `respaldo_gestion_${fecha}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('✅ Respaldo exportado correctamente');
    } catch (error) {
        alert('❌ Error al exportar: ' + error.message);
    }
}

// =============================================
// IMPORTAR BASE DE DATOS
// =============================================
function importarDB() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.style.display = 'none';
    document.body.appendChild(input);

    input.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (!file) {
            document.body.removeChild(input);
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const datos = JSON.parse(e.target.result);

                if (!datos.properties && !datos.payments && !datos.averias) {
                    alert('❌ El archivo no es un respaldo válido');
                    document.body.removeChild(input);
                    return;
                }

                const confirmMsg = '⚠️ ¿Estás seguro de que quieres importar este respaldo?\n\n' +
                    'Se reemplazarán TODOS los datos actuales.\n' +
                    'Propiedades: ' + (JSON.parse(datos.properties || '[]').length || 0) + '\n' +
                    'Pagos: ' + (JSON.parse(datos.payments || '[]').length || 0) + '\n' +
                    'Averías: ' + (JSON.parse(datos.averias || '[]').length || 0);

                if (!confirm(confirmMsg)) {
                    document.body.removeChild(input);
                    return;
                }

                if (datos.userName) localStorage.setItem('userName', datos.userName);
                if (datos.properties) localStorage.setItem('properties', datos.properties);
                if (datos.payments) localStorage.setItem('payments', datos.payments);
                if (datos.averias) localStorage.setItem('averias', datos.averias);

                alert('✅ Datos importados correctamente.\nLa app se reiniciará para aplicar los cambios.');
                document.body.removeChild(input);
                location.reload();

            } catch (error) {
                alert('❌ Error al importar: ' + error.message);
                document.body.removeChild(input);
            }
        };

        reader.readAsText(file);
    });

    input.click();
}

// =============================================
// MOSTRAR ACERCA DE
// =============================================
function mostrarAcercaDe() {
    const modalContent = `
        <div style="text-align: center; padding: 4px 0;">
            <!-- Logo de la app -->
            <div style="width: 100px; height: 100px; margin: 0 auto 16px auto; border-radius: 24px; overflow: hidden; border: 4px solid #00C9A7; box-shadow: 0 4px 15px rgba(0,201,167,0.3);">
                <img src="assets/ic.png" alt="MiEspacio" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            
            <!-- Descripción -->
            <div style="text-align: left; margin: 16px 0; padding: 0 4px;">
                <p style="font-size: 14px; color: #2B2B2B; line-height: 1.7; margin-bottom: 10px;">
                    <strong>MiEspacio</strong> es una app desarrollada para:
                </p>
                <ul style="list-style: none; padding: 0; font-size: 14px; color: #2B2B2B; line-height: 2;">
                    <li>✅ <strong>Gestionar</strong> tus propiedades de forma fácil y rápida</li>
                    <li>✅ <strong>Controlar</strong> los pagos de renta y servicios (luz y agua)</li>
                    <li>✅ <strong>Registrar</strong> averías y darles seguimiento</li>
                    <li>✅ <strong>Generar</strong> reportes detallados para imprimir</li>
                    <li>✅ <strong>Respaldar</strong> tus datos con importación y exportación</li>
                    <li>✅ <strong>100% local</strong> - Sin conexión a internet, tus datos están seguros</li>
                </ul>
                <p style="font-size: 13px; color: #666; line-height: 1.6; margin-top: 10px; padding: 12px; background: #F0F4F8; border-radius: 8px;">
                    💡 <strong>Beneficio clave:</strong> Toda tu información de propiedades, pagos y averías en un solo lugar, accesible desde cualquier dispositivo sin necesidad de internet.
                </p>
            </div>
            
            <!-- Línea divisoria -->
            <div style="border-top: 2px solid #E8ECF0; margin: 16px 0;"></div>
            
            <!-- Desarrollador -->
            <div style="font-size: 14px; color: #2B2B2B; line-height: 2;">
                <!-- Foto del desarrollador -->
                <div style="width: 80px; height: 80px; margin: 0 auto 12px auto; border-radius: 50%; overflow: hidden; border: 3px solid #00C9A7; box-shadow: 0 2px 10px rgba(0,201,167,0.2);">
                    <img src="assets/mi.png" alt="Amayasily" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
                <p><strong>Desarrollado por:</strong> Amayasily</p>
                <p>📱 <strong>WhatsApp:</strong> <span style="color: #00C9A7; font-weight: 500;"> (52)55 4543 6557</span></p>
                <p>📧 <strong>Email:</strong> <span style="color: #00C9A7; font-weight: 500;">amayaqsas@gmail.com</span></p>
            </div>
            
            <!-- Botón cerrar -->
            <button onclick="closeModal('acercaDeModal')" 
                    style="margin-top: 16px; padding: 10px 30px; border-radius: 10px; border: none; 
                           background: #00C9A7; color: white; font-weight: 600; font-size: 14px; cursor: pointer;
                           box-shadow: 0 4px 12px rgba(0,201,167,0.3); width: 100%;">
                Cerrar
            </button>
        </div>
    `;

    let modal = document.getElementById('acercaDeModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'acercaDeModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 420px; padding: 24px; max-height: 90vh; overflow-y: auto;">
                <div id="acercaDeContent"></div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('visible');
                document.body.style.overflow = 'auto';
            }
        });
    }

    document.getElementById('acercaDeContent').innerHTML = modalContent;
    openModal('acercaDeModal');
}

// =============================================
// FUNCIÓN DE AYUDA UNIFICADA
// =============================================
function showHelp(section) {
    const helpModal = document.getElementById('helpModal');
    const title = helpModal.querySelector('.modal-title');
    const content = document.getElementById('helpContent');

    const helpContent = {
        inmuebles: `
            <p style="margin-bottom: 12px; line-height: 1.6; font-size: 14px;">
                <strong>💡 Gestión de Inmuebles</strong>
            </p>
            <ul style="list-style: none; padding: 0; font-size: 14px; line-height: 2;">
                <li>• <strong>+ Nuevo</strong>: Agrega un nuevo inmueble</li>
                <li>• <strong>Tarjeta</strong>: Toca una propiedad para editarla</li>
                <li>• <strong>Ubicación</strong>: Registra colonia, municipio y código postal</li>
                <li>• <strong>Filtros</strong>: Filtra por colonia o municipio</li>
                <li>• <strong>Eliminar</strong>: Usa el icono 🗑️ para borrar una propiedad</li>
                <li>• <strong>Datos</strong>: Toda la info se guarda localmente</li>
            </ul>
            <div style="margin-top: 16px; padding: 12px; background-color: #FFD143; border-radius: 10px; font-size: 13px;">
                ⚡ La renta base es el monto que se usa para calcular los pagos
            </div>
        `,
        pagos: `
            <p style="margin-bottom: 12px; line-height: 1.6; font-size: 14px;">
                <strong>💰 Control de Pagos</strong>
            </p>
            <ul style="list-style: none; padding: 0; font-size: 14px; line-height: 2;">
                <li>• <strong>Selector</strong>: Elige propiedad, año y mes</li>
                <li>• <strong>Registrar Pago</strong>: Abre el formulario para registrar</li>
                <li>• <strong>Servicios</strong>: Registra montos de Luz y Agua</li>
                <li>• <strong>Estatus</strong>: Pagado, Abono o Pendiente</li>
                <li>• <strong>Total</strong>: Suma automática de renta + servicios</li>
                <li>• <strong>Filtros</strong>: Por municipio o inquilino</li>
            </ul>
            <div style="margin-top: 16px; padding: 12px; background-color: #FFD143; border-radius: 10px; font-size: 13px;">
                🟢 Pagado · 🟡 Abono · ⚪ Pendiente
            </div>
        `,
        reportes: `
            <p style="margin-bottom: 12px; line-height: 1.6; font-size: 14px;">
                <strong>📊 Reportes</strong>
            </p>
            <ul style="list-style: none; padding: 0; font-size: 14px; line-height: 2;">
                <li>• <strong>Filtro</strong>: Selecciona mes y año</li>
                <li>• <strong>Reporte Detallado</strong>: Lista completa por municipio</li>
                <li>• <strong>Totales</strong>: Opción para mostrar/ocultar totales</li>
                <li>• <strong>Formato</strong>: Tamaño carta vertical para impresión</li>
                <li>• <strong>Exportar</strong>: Abre el reporte en nueva pestaña</li>
            </ul>
            <div style="margin-top: 16px; padding: 12px; background-color: #FF3377; border-radius: 10px; font-size: 13px; color: white;">
                📄 El reporte se abre en nueva pestaña para imprimir o guardar
            </div>
        `,
        averias: `
            <p style="margin-bottom: 12px; line-height: 1.6; font-size: 14px;">
                <strong>🔧 Gestión de Averías</strong>
            </p>
            <ul style="list-style: none; padding: 0; font-size: 14px; line-height: 2;">
                <li>• <strong>Buscar propiedad</strong>: Encuentra la propiedad por nombre, inquilino o municipio</li>
                <li>• <strong>Seleccionar</strong>: Toca la propiedad para seleccionarla</li>
                <li>• <strong>Agregar Avería</strong>: Registra una incidencia en la propiedad seleccionada</li>
                <li>• <strong>✏️ Editar</strong>: Modifica la descripción, fecha o notas</li>
                <li>• <strong>🗑️ Eliminar</strong>: Borra una avería registrada</li>
            </ul>
            <div style="margin-top: 16px; padding: 12px; background-color: #FFD143; border-radius: 10px; font-size: 13px;">
                ⚡ Las averías aparecen en el Dashboard
            </div>
        `,
        configuracion: `
            <p style="margin-bottom: 12px; line-height: 1.6; font-size: 14px;">
                <strong>⚙️ Configuración</strong>
            </p>
            <ul style="list-style: none; padding: 0; font-size: 14px; line-height: 2;">
                <li>• <strong>Cambiar Nombre</strong>: Actualiza tu nombre de usuario</li>
                <li>• <strong>Exportar DB</strong>: Guarda un respaldo de todos los datos en un archivo JSON</li>
                <li>• <strong>Importar DB</strong>: Restaura un respaldo desde un archivo JSON</li>
                <li>• <strong>Acerca de</strong>: Información del desarrollador y la app</li>
                <li>• <strong>Reiniciar App</strong>: Borra TODOS los datos y vuelve al inicio</li>
                <li>• <strong>Privacidad</strong>: Todos los datos se guardan localmente</li>
            </ul>
            <div style="margin-top: 16px; padding: 12px; background-color: #00C9A7; border-radius: 10px; font-size: 13px; color: white;">
                🔒 100% local - Sin conexión a internet
            </div>
        `
    };

    title.textContent = `📖 Ayuda - ${section.charAt(0).toUpperCase() + section.slice(1)}`;
    content.innerHTML = helpContent[section] || helpContent.inmuebles;

    openModal('helpModal');
}

// =============================================
// EXPORTAR FUNCIONES
// =============================================
window.resetApp = resetApp;
window.exportarDB = exportarDB;
window.importarDB = importarDB;
window.mostrarAcercaDe = mostrarAcercaDe;
window.showHelp = showHelp;