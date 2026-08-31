// =============================================
// INICIALIZACIÓN DE LA APLICACIÓN
// =============================================

// ===== RED DE SEGURIDAD: PROTECCIÓN CONTRA ERRORES DE MÓDULOS =====
const funcionesSeguras = [
    'renderPaymentMonths', 'openPaymentModal', 'renderPaymentSelector', 'renderPaymentFilters',
    'changePaymentProperty', 'changePaymentYear', 'applyPaymentFilter', 'clearPaymentFilters',
    'togglePaymentFields', 'savePayment', 'updatePaymentTotal',
    'filterProperties', 'selectPropertyForAveria', 'openAveriaFromSelection', 
    'filterAverias', 'clearAveriaFilter', 'editAveria', 'saveAveria', 'deleteAveria',
    'renderReportes', 'calculateStats', 'changeReportMonth', 'changeReportYear', 'exportReportPDF',
    'renderProperties', 'renderPropertyFilters', 'applyFilter', 'showAddProperty', 'editProperty',
    'saveProperty', 'deleteProperty', 'updateIndicators', 'showHelp', 'exportarDB', 'importarDB', 'resetApp'
];

funcionesSeguras.forEach(func => {
    if (typeof window[func] === 'undefined') {
        window[func] = function() { console.warn(`⚠️ La función ${func} aún no está definida en su módulo.`); };
    }
});
// ===== FIN DE LA RED DE SEGURIDAD =====

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Iniciando aplicación...');
    
    // ===== CARGAR TODOS LOS DATOS =====
    loadProperties();
    loadPayments();
    loadAverias();
    
    // ===== SINCRONIZAR window.properties =====
    window.properties = properties;
    window.payments = payments;
    window.averias = averias;
    
    // ===== RENDERIZAR FILTROS =====
    renderPropertyFilters();
    
    // ===== ACTUALIZAR INDICADORES =====
    updateIndicators();
    updateAveriasIndicator();
    
    // ===== RENDERIZAR DASHBOARD =====
    renderSaldosPendientes();
    renderDashboardAverias();

    // ===== MOSTRAR DASHBOARD POR DEFECTO =====
    const greetingSection = document.querySelector('.greeting-section');
    const saldosContainer = document.getElementById('saldosPendientesContainer');
    const averiasContainer = document.getElementById('averiasDashboardContainer');
    
    if (greetingSection) greetingSection.style.display = 'block';
    if (saldosContainer) saldosContainer.style.display = 'block';
    if (averiasContainer) averiasContainer.style.display = 'block';

    document.querySelectorAll('.module-section').forEach(mod => {
        mod.style.display = 'none';
        mod.classList.remove('active');
    });

    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(nav => nav.classList.remove('active'));
    const dashboardNav = document.querySelector('.nav-item[data-section="dashboard"]');
    if (dashboardNav) dashboardNav.classList.add('active');

    console.log('✅ Aplicación inicializada correctamente');
    console.log(`📦 Propiedades cargadas: ${properties.length}`);
    console.log(`📦 Pagos cargados: ${payments.length}`);
    console.log(`📦 Averías cargadas: ${averias.length}`);
});

function recargarDatos() {
    loadProperties();
    loadPayments();
    loadAverias();
    window.properties = properties;
    window.payments = payments;
    window.averias = averias;
    renderSaldosPendientes();
    renderDashboardAverias();
    updateIndicators();
    updateAveriasIndicator();
}

function renderSaldosPendientes() {
    const container = document.getElementById('saldosPendientesContainer');
    if (!container) return;

    const props = getProperties();
    const allPayments = window.payments || [];
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const monthName = meses[currentMonth];
    
    const saldosPendientes = props.filter(prop => {
        const payment = allPayments.find(p => 
            p.propertyId === prop.id && 
            p.year === currentYear && 
            p.month === currentMonth
        );
        if (!payment) return true;
        return payment.status === 'abono' || payment.status === 'pendiente';
    });

    if (saldosPendientes.length === 0) {
        container.innerHTML = `
            <div style="background: #F0F4F8; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">Ver mis saldos pendientes</div>
                    <span style="font-size: 12px; color: #00C9A7; cursor: pointer; font-weight: 500;" onclick="navegarA('pagos')">Ir a pagos →</span>
                </div>
                <div style="text-align: center; padding: 20px; color: #888; font-size: 13px;">
                    ✅ Todos los pagos al día
                </div>
            </div>
        `;
        return;
    }

    let totalPendiente = 0;

    container.innerHTML = `
        <div style="background: #F0F4F8; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">Ver mis saldos pendientes</div>
                <span style="font-size: 12px; color: #00C9A7; cursor: pointer; font-weight: 500;" onclick="navegarA('pagos')">Ir a pagos →</span>
            </div>
            
            <div style="font-size: 12px; color: #888; margin-bottom: 10px;">
                📅 ${monthName} ${currentYear}
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
                ${saldosPendientes.map(prop => {
                    const payment = allPayments.find(p => 
                        p.propertyId === prop.id && 
                        p.year === currentYear && 
                        p.month === currentMonth
                    );
                    
                    let montoPendiente = prop.rent;
                    let statusText = 'Pendiente';
                    let statusColor = '#FF8A8A';
                    let totalRenta = prop.rent;
                    
                    if (payment) {
                        const luz = payment.luzAmount || 0;
                        const agua = payment.aguaAmount || 0;
                        totalRenta = prop.rent + luz + agua;
                        
                        if (payment.status === 'abono') {
                            montoPendiente = totalRenta - payment.amount;
                            statusText = 'Abono';
                            statusColor = '#FFD93D';
                        } else if (payment.status === 'pendiente') {
                            montoPendiente = totalRenta;
                            statusText = 'Pendiente';
                            statusColor = '#FF8A8A';
                        }
                    }
                    
                    totalPendiente += montoPendiente;
                    
                    return `
                        <div onclick="verDetalleSaldo('${prop.id}')" 
                             style="display: flex; justify-content: space-between; align-items: center; 
                                    padding: 10px 14px; background: #FFFFFF; border-radius: 10px; 
                                    border-left: 4px solid ${statusColor}; cursor: pointer;
                                    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
                                    transition: all 0.2s ease;"
                             onmouseover="this.style.boxShadow='0 2px 8px rgba(0,0,0,0.08)'"
                             onmouseout="this.style.boxShadow='0 1px 3px rgba(0,0,0,0.04)'">
                            <div>
                                <div style="font-weight: 600; font-size: 15px; color: #2B2B2B;">${prop.name}</div>
                                <div style="font-size: 12px; color: #888; margin-top: 2px;">
                                    ${prop.tenant ? '👤 ' + prop.tenant : ''}
                                    ${prop.municipio ? ' · ' + prop.municipio : ''}
                                </div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 16px; font-weight: 700; color: #2B2B2B;">${formatCurrency(montoPendiente)}</div>
                                <div style="font-size: 11px; color: ${statusColor}; font-weight: 600;">${statusText}</div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            <div style="margin-top: 12px; padding-top: 10px; border-top: 2px solid #E8ECF0; display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 14px; font-weight: 600; color: #2B2B2B;">Total Pendiente</span>
                <span style="font-size: 20px; font-weight: 700; color: #2B2B2B;">${formatCurrency(totalPendiente)}</span>
            </div>
        </div>
    `;
}

function renderDashboardAverias() {
    const container = document.getElementById('averiasDashboardContainer');
    if (!container) return;

    const averiasMostrar = averias.length > 0 ? averias.slice(0, 5) : [];

    if (averiasMostrar.length === 0) {
        container.innerHTML = `
            <div style="background: #F0F4F8; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                    <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">🔧 Ver Reparaciones Pendientes</div>
                    <span style="font-size: 12px; color: #00C9A7; cursor: pointer; font-weight: 500;" onclick="navegarA('averias')">Ver todas →</span>
                </div>
                <div style="text-align: center; padding: 20px; color: #888; font-size: 13px;">
                    ✅ No hay reparaciones pendientes
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div style="background: #F0F4F8; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">🔧 Ver Reparaciones Pendientes</div>
                <span style="font-size: 12px; color: #00C9A7; cursor: pointer; font-weight: 500;" onclick="navegarA('averias')">Ver todas →</span>
            </div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
                ${averiasMostrar.map(a => {
                    const prop = getProperties().find(p => p.id === a.propertyId);
                    const tenant = prop ? prop.tenant : '';
                    const municipio = prop ? prop.municipio : '';
                    
                    return `
                        <div onclick="verDetalleAveria('${a.id}')" 
                             style="display: flex; justify-content: space-between; align-items: center; 
                                    padding: 10px 14px; background: #FFFFFF; border-radius: 10px; 
                                    border-left: 4px solid #FFD93D; cursor: pointer;
                                    box-shadow: 0 1px 3px rgba(0,0,0,0.04);
                                    transition: all 0.2s ease;"
                             onmouseover="this.style.boxShadow='0 2px 8px rgba(0,0,0,0.08)'"
                             onmouseout="this.style.boxShadow='0 1px 3px rgba(0,0,0,0.04)'">
                            <div style="flex: 1; min-width: 0;">
                                <div style="font-weight: 600; font-size: 15px; color: #2B2B2B;">${a.propertyName}</div>
                                <div style="font-size: 13px; color: #666; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px;">
                                    ${a.description.length > 40 ? a.description.substring(0, 40) + '...' : a.description}
                                </div>
                                <div style="font-size: 12px; color: #999; margin-top: 3px;">
                                    ${tenant ? '👤 ' + tenant : ''}
                                    ${municipio ? ' · ' + municipio : ''}
                                    ${a.fecha ? ' · 📅 ' + a.fecha : ''}
                                </div>
                            </div>
                            <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
                                <span style="font-size: 20px; color: #CCC;">›</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

function verDetalleSaldo(propertyId) {
    const props = getProperties();
    const prop = props.find(p => p.id === propertyId);
    if (!prop) {
        showToast('⚠️ Propiedad no encontrada');
        return;
    }

    const allPayments = window.payments || [];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const monthName = meses[currentMonth];

    const payment = allPayments.find(p => 
        p.propertyId === propertyId && 
        p.year === currentYear && 
        p.month === currentMonth
    );

    let montoPendiente = prop.rent;
    let statusText = 'Pendiente';
    let statusColor = '#FF8A8A';
    let totalRenta = prop.rent;
    let luzAmount = 0;
    let aguaAmount = 0;
    let montoPagado = 0;
    let paymentDate = '';
    let notes = '';

    if (payment) {
        luzAmount = payment.luzAmount || 0;
        aguaAmount = payment.aguaAmount || 0;
        totalRenta = prop.rent + luzAmount + aguaAmount;
        montoPagado = payment.amount || 0;
        paymentDate = payment.paymentDate || '';
        notes = payment.notes || '';
        
        if (payment.status === 'abono') {
            montoPendiente = totalRenta - payment.amount;
            statusText = 'Abono';
            statusColor = '#FFD93D';
        } else if (payment.status === 'pendiente') {
            montoPendiente = totalRenta;
            statusText = 'Pendiente';
            statusColor = '#FF8A8A';
        } else if (payment.status === 'pagado') {
            montoPendiente = 0;
            statusText = 'Pagado';
            statusColor = '#6BCB9C';
        }
    }

    const modalContent = `
        <div style="position: relative;">
            <button onclick="closeModal('detalleSaldoModal')" 
                    style="position: absolute; top: -8px; right: -8px; background: none; border: none; font-size: 24px; cursor: pointer; color: #999;">
                ✕
            </button>
            <h3 style="font-size: 18px; font-weight: 700; color: #2B2B2B; margin-bottom: 4px;">${prop.name}</h3>
            <div style="font-size: 13px; color: #888; margin-bottom: 16px;">
                ${prop.municipio || 'Sin municipio'} ${prop.colonia ? '- ' + prop.colonia : ''}
                ${prop.tenant ? ' · 👤 ' + prop.tenant : ''}
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px;">
                <div style="background: #F5F7FA; border-radius: 8px; padding: 10px; text-align: center;">
                    <div style="font-size: 10px; color: #888;">📅 Mes</div>
                    <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">${monthName} ${currentYear}</div>
                </div>
                <div style="background: #F5F7FA; border-radius: 8px; padding: 10px; text-align: center;">
                    <div style="font-size: 10px; color: #888;">💰 Renta Base</div>
                    <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">${formatCurrency(prop.rent)}</div>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-bottom: 14px;">
                <div style="background: #F8FAFB; border-radius: 8px; padding: 8px; text-align: center; border: 1px solid #E8ECF0;">
                    <div style="font-size: 9px; color: #888;">💡 Luz</div>
                    <div style="font-size: 13px; font-weight: 600; color: #2B2B2B;">${formatCurrency(luzAmount)}</div>
                </div>
                <div style="background: #F8FAFB; border-radius: 8px; padding: 8px; text-align: center; border: 1px solid #E8ECF0;">
                    <div style="font-size: 9px; color: #888;">💧 Agua</div>
                    <div style="font-size: 13px; font-weight: 600; color: #2B2B2B;">${formatCurrency(aguaAmount)}</div>
                </div>
                <div style="background: #F8FAFB; border-radius: 8px; padding: 8px; text-align: center; border: 1px solid #E8ECF0;">
                    <div style="font-size: 9px; color: #888;">💲 Total</div>
                    <div style="font-size: 13px; font-weight: 600; color: #2B2B2B;">${formatCurrency(totalRenta)}</div>
                </div>
            </div>

            <div style="background: ${statusColor}20; border-radius: 10px; padding: 12px; margin-bottom: 14px; border: 2px solid ${statusColor};">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-size: 13px; font-weight: 600; color: #2B2B2B;">Estatus</span>
                    <span style="font-size: 14px; font-weight: 700; color: ${statusColor};">${statusText}</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                    <span style="font-size: 13px; font-weight: 600; color: #2B2B2B;">Monto Pendiente</span>
                    <span style="font-size: 16px; font-weight: 700; color: #2B2B2B;">${formatCurrency(montoPendiente)}</span>
                </div>
                ${montoPagado > 0 ? `
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                        <span style="font-size: 12px; color: #888;">Monto Pagado</span>
                        <span style="font-size: 13px; font-weight: 600; color: #6BCB9C;">${formatCurrency(montoPagado)}</span>
                    </div>
                ` : ''}
                ${paymentDate ? `
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
                        <span style="font-size: 12px; color: #888;">Fecha de Pago</span>
                        <span style="font-size: 13px; font-weight: 600; color: #2B2B2B;">${paymentDate}</span>
                    </div>
                ` : ''}
                ${notes ? `
                    <div style="margin-top: 6px; padding-top: 6px; border-top: 1px solid #E8ECF0;">
                        <span style="font-size: 11px; color: #888;">📝 ${notes}</span>
                    </div>
                ` : ''}
            </div>

            <div style="display: flex; gap: 10px; margin-top: 10px;">
                <button onclick="closeModal('detalleSaldoModal'); navegarA('pagos')" 
                        style="flex: 1; padding: 10px; border-radius: 10px; border: none; 
                               background: #00C9A7; color: white; font-weight: 600; font-size: 14px; cursor: pointer;
                               box-shadow: 0 4px 12px rgba(0,201,167,0.3);">
                    💰 Ir a Pagos
                </button>
                <button onclick="closeModal('detalleSaldoModal')" 
                        style="flex: 1; padding: 10px; border-radius: 10px; border: 2px solid #E8ECF0; 
                               background: white; color: #666; font-weight: 600; font-size: 14px; cursor: pointer;">
                    Cerrar
                </button>
            </div>
        </div>
    `;

    let modal = document.getElementById('detalleSaldoModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'detalleSaldoModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 420px; padding: 24px;">
                <div id="detalleSaldoContent"></div>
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

    document.getElementById('detalleSaldoContent').innerHTML = modalContent;
    openModal('detalleSaldoModal');
}

function verDetalleAveria(id) {
    const averia = averias.find(a => a.id === id);
    if (!averia) {
        showToast('⚠️ Avería no encontrada');
        return;
    }

    const prop = getProperties().find(p => p.id === averia.propertyId);
    const tenant = prop ? prop.tenant : 'Sin inquilino';
    const municipio = prop ? prop.municipio : 'Sin municipio';
    const colonia = prop ? prop.colonia : '';

    const modalContent = `
        <div style="position: relative;">
            <button onclick="closeModal('detalleAveriaModal')" 
                    style="position: absolute; top: -8px; right: -8px; background: none; border: none; font-size: 24px; cursor: pointer; color: #999;">
                ✕
            </button>
            <h3 style="font-size: 18px; font-weight: 700; color: #2B2B2B; margin-bottom: 4px;">🔧 ${averia.propertyName}</h3>
            <div style="font-size: 13px; color: #888; margin-bottom: 16px;">
                ${municipio} ${colonia ? '- ' + colonia : ''}
            </div>
            
            <div style="background: #F5F7FA; border-radius: 10px; padding: 14px; margin-bottom: 14px;">
                <div style="font-size: 12px; color: #888; margin-bottom: 4px;">📝 Descripción</div>
                <div style="font-size: 15px; color: #2B2B2B;">${averia.description}</div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 14px;">
                <div style="background: #F5F7FA; border-radius: 8px; padding: 10px; text-align: center;">
                    <div style="font-size: 10px; color: #888;">📅 Fecha</div>
                    <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">${averia.fecha || 'No registrada'}</div>
                </div>
                <div style="background: #F5F7FA; border-radius: 8px; padding: 10px; text-align: center;">
                    <div style="font-size: 10px; color: #888;">👤 Inquilino</div>
                    <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">${tenant}</div>
                </div>
            </div>

            ${averia.notas ? `
                <div style="background: #FFF8E1; border-radius: 10px; padding: 12px; margin-bottom: 14px; border-left: 4px solid #FFD93D;">
                    <div style="font-size: 12px; color: #888; margin-bottom: 4px;">📝 Notas</div>
                    <div style="font-size: 14px; color: #2B2B2B;">${averia.notas}</div>
                </div>
            ` : ''}

            <div style="display: flex; gap: 10px; margin-top: 10px;">
                <button onclick="closeModal('detalleAveriaModal'); navegarA('averias')" 
                        style="flex: 1; padding: 10px; border-radius: 10px; border: none; 
                               background: #00C9A7; color: white; font-weight: 600; font-size: 14px; cursor: pointer;
                               box-shadow: 0 4px 12px rgba(0,201,167,0.3);">
                    🔧 Ir a Averías
                </button>
                <button onclick="closeModal('detalleAveriaModal')" 
                        style="flex: 1; padding: 10px; border-radius: 10px; border: 2px solid #E8ECF0; 
                               background: white; color: #666; font-weight: 600; font-size: 14px; cursor: pointer;">
                    Cerrar
                </button>
            </div>
        </div>
    `;

    let modal = document.getElementById('detalleAveriaModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'detalleAveriaModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 420px; padding: 24px;">
                <div id="detalleAveriaContent"></div>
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

    document.getElementById('detalleAveriaContent').innerHTML = modalContent;
    openModal('detalleAveriaModal');
}

function navegarA(modulo) {
    const navItem = document.querySelector(`.nav-item[data-section="${modulo}"]`);
    if (navItem) {
        navItem.click();
    }
}

function changeUserName() {
    const input = document.getElementById('changeNameInput');
    const newName = input.value.trim();
    
    if (newName === '') {
        alert('Por favor, ingresa un nombre válido.');
        return;
    }
    
    localStorage.setItem('userName', newName);
    document.getElementById('userNameDisplay').textContent = newName;
    input.value = '';
    alert('✅ Nombre actualizado correctamente');
}

// =============================================
// EXPORTAR FUNCIONES GLOBALES
// =============================================
window.changeUserName = changeUserName;
window.navegarA = navegarA;
window.verDetalleSaldo = verDetalleSaldo;
window.verDetalleAveria = verDetalleAveria;
window.renderSaldosPendientes = renderSaldosPendientes;
window.renderDashboardAverias = renderDashboardAverias;
window.recargarDatos = recargarDatos;

window.loadProperties = loadProperties;
window.saveProperties = saveProperties;
window.renderProperties = renderProperties;
window.renderPropertyFilters = renderPropertyFilters;
window.applyFilter = applyFilter;
window.showAddProperty = showAddProperty;
window.editProperty = editProperty;
window.saveProperty = saveProperty;
window.deleteProperty = deleteProperty;
window.updateIndicators = updateIndicators;

window.loadPayments = loadPayments;
window.savePayments = savePayments;
window.renderPaymentFilters = renderPaymentFilters;
window.renderPaymentSelector = renderPaymentSelector;
window.renderPaymentMonths = renderPaymentMonths;
window.changePaymentProperty = changePaymentProperty;
window.changePaymentYear = changePaymentYear;
window.applyPaymentFilter = applyPaymentFilter;
window.clearPaymentFilters = clearPaymentFilters;
window.openPaymentModal = openPaymentModal;
window.togglePaymentFields = togglePaymentFields;
window.savePayment = savePayment;
window.updatePaymentTotal = updatePaymentTotal;

window.renderReportes = renderReportes;
window.calculateStats = calculateStats;
window.changeReportMonth = changeReportMonth;
window.changeReportYear = changeReportYear;
window.exportReportPDF = exportReportPDF;

window.loadAverias = loadAverias;
window.saveAverias = saveAverias;
window.renderAverias = renderAverias;
window.filterAverias = filterAverias;
window.clearAveriaFilter = clearAveriaFilter;
window.filterProperties = filterProperties;
window.selectPropertyForAveria = selectPropertyForAveria;
window.openAveriaFromSelection = openAveriaFromSelection;
window.editAveria = editAveria;
window.saveAveria = saveAveria;
window.deleteAveria = deleteAveria;
window.updateAveriasIndicator = updateAveriasIndicator;
window.showToast = showToast;

window.resetApp = resetApp;
window.exportarDB = exportarDB;
window.importarDB = importarDB;
window.showHelp = showHelp;

console.log('📦 Todas las funciones exportadas correctamente');