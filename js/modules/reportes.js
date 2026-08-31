// =============================================
// MÓDULO DE REPORTES - COLUMNAS AJUSTADAS
// =============================================

let reportYear = new Date().getFullYear();
let reportMonth = new Date().getMonth();
let mostrarTotales = true;

// Renderizar reportes
function renderReportes() {
    const container = document.getElementById('reportesContainer');
    if (!container) return;

    const props = getProperties();
    if (props.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 40px;">
                <span class="empty-icon">📊</span>
                <p style="font-size: 14px;">No hay propiedades registradas</p>
                <p style="font-size: 12px; color: #CCC;">Agrega propiedades para ver reportes</p>
            </div>
        `;
        return;
    }

    const storedPayments = localStorage.getItem('payments');
    if (storedPayments) {
        try {
            window.payments = JSON.parse(storedPayments);
        } catch (e) {
            window.payments = [];
        }
    }

    const stats = calculateStats();
    const monthName = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'][reportMonth];

    container.innerHTML = `
        <div style="background: white; border-radius: 12px; padding: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 16px;">
            <div style="display: flex; gap: 10px; align-items: end; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 120px;">
                    <label style="font-size: 12px; font-weight: 600; color: #666; display: block; margin-bottom: 4px;">📅 Mes</label>
                    <select id="reportMonthSelect" onchange="changeReportMonth()" 
                            style="width: 100%; padding: 10px; border: 2px solid #E0E0E0; border-radius: 10px; font-size: 14px; background: white;">
                        ${['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'].map((m, i) => `
                            <option value="${i}" ${i === reportMonth ? 'selected' : ''}>${m}</option>
                        `).join('')}
                    </select>
                </div>
                <div style="flex: 1; min-width: 100px;">
                    <label style="font-size: 12px; font-weight: 600; color: #666; display: block; margin-bottom: 4px;">📆 Año</label>
                    <select id="reportYearSelect" onchange="changeReportYear()" 
                            style="width: 100%; padding: 10px; border: 2px solid #E0E0E0; border-radius: 10px; font-size: 14px; background: white;">
                        ${[2024, 2025, 2026, 2027].map(y => `
                            <option value="${y}" ${y === reportYear ? 'selected' : ''}>${y}</option>
                        `).join('')}
                    </select>
                </div>
                <button onclick="abrirReporteImpresion()" 
                        style="padding: 10px 24px; border-radius: 10px; border: none; 
                               background: #FF3377; color: white; font-weight: 600; font-size: 14px; cursor: pointer;
                               box-shadow: 0 4px 12px rgba(255,51,119,0.3); white-space: nowrap;">
                    📄 Ver / Imprimir Reporte
                </button>
            </div>
        </div>

        <div style="background: linear-gradient(135deg, #00C9A7, #00A88A); border-radius: 12px; padding: 16px; margin-bottom: 16px; color: white;">
            <div style="font-size: 14px; opacity: 0.9;">📊 Resumen de ${monthName} ${reportYear}</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-top: 10px;">
                <div style="text-align: center;">
                    <div style="font-size: 11px; opacity: 0.8;">💰 Total Cobrado</div>
                    <div style="font-size: 20px; font-weight: 700;">${formatCurrency(stats.totalCollected)}</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 11px; opacity: 0.8;">📋 Propiedades</div>
                    <div style="font-size: 20px; font-weight: 700;">${stats.totalProperties}</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 11px; opacity: 0.8;">✅ Pagos Completos</div>
                    <div style="font-size: 20px; font-weight: 700;">${stats.completedPayments}</div>
                </div>
            </div>
        </div>

        <div style="background: white; border-radius: 12px; padding: 14px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); margin-bottom: 16px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">💳 Pagos del Mes</div>
                <span style="font-size: 12px; color: #888;">${stats.paymentsList.length} registros</span>
            </div>
            ${stats.paymentsList.length === 0 ? `
                <div style="text-align: center; padding: 20px; color: #999; font-size: 13px;">
                    No hay pagos registrados para este mes
                </div>
            ` : `
                <div style="display: flex; flex-direction: column; gap: 6px; max-height: 300px; overflow-y: auto;">
                    ${stats.paymentsList.map(p => `
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: #F8F9FA; border-radius: 8px; border-left: 4px solid ${p.status === 'pagado' ? '#00C9A7' : p.status === 'abono' ? '#FFD143' : '#E0E0E0'};">
                            <div>
                                <div style="font-size: 14px; font-weight: 600; color: #2B2B2B;">${p.property}</div>
                                <div style="font-size: 12px; color: #888;">${p.tenant || 'Sin inquilino'} · ${p.municipio || ''}</div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 14px; font-weight: 700; color: #FF3377;">${formatCurrency(p.amount)}</div>
                                <div style="font-size: 12px; font-weight: 600; color: ${p.status === 'pagado' ? '#00C9A7' : p.status === 'abono' ? '#FFD143' : '#999'};">
                                    ${p.status === 'pagado' ? '✅ Pagado' : p.status === 'abono' ? '🟡 Abono' : '⬜ Pendiente'}
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `}
        </div>
    `;
}

function calculateStats() {
    const props = getProperties();
    
    let allPayments = window.payments || [];
    if (allPayments.length === 0) {
        const stored = localStorage.getItem('payments');
        if (stored) {
            try {
                allPayments = JSON.parse(stored);
                window.payments = allPayments;
            } catch (e) {
                allPayments = [];
            }
        }
    }
    
    const monthPayments = allPayments.filter(p => 
        p.year === reportYear && 
        p.month === reportMonth
    );

    const paymentsList = props.map(prop => {
        const payment = monthPayments.find(p => p.propertyId === prop.id);
        return {
            property: prop.name,
            tenant: prop.tenant || '',
            municipio: prop.municipio || '',
            colonia: prop.colonia || '',
            rent: prop.rent,
            luzAmount: payment ? payment.luzAmount || 0 : 0,
            aguaAmount: payment ? payment.aguaAmount || 0 : 0,
            amount: payment ? payment.amount || 0 : 0,
            status: payment ? payment.status : 'pendiente',
            paymentDate: payment ? payment.paymentDate : null,
            notes: payment ? payment.notes : ''
        };
    });

    let totalCollected = 0;
    let completedPayments = 0;
    
    paymentsList.forEach(p => {
        if (p.status === 'pagado') {
            totalCollected += p.amount;
            completedPayments++;
        } else if (p.status === 'abono') {
            totalCollected += p.amount;
        }
    });

    return {
        totalCollected,
        totalProperties: props.length,
        completedPayments,
        paymentsList
    };
}

function changeReportMonth() {
    const select = document.getElementById('reportMonthSelect');
    if (select) {
        reportMonth = parseInt(select.value);
        renderReportes();
    }
}

function changeReportYear() {
    const select = document.getElementById('reportYearSelect');
    if (select) {
        reportYear = parseInt(select.value);
        renderReportes();
    }
}

// =============================================
// ABRIR REPORTE PARA IMPRIMIR
// =============================================
function abrirReporteImpresion() {
    const props = getProperties();
    if (props.length === 0) {
        alert('⚠️ No hay propiedades registradas para generar un reporte');
        return;
    }

    showToast('📄 Preparando reporte...');

    try {
        const monthName = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'][reportMonth];
        
        let allPayments = window.payments || [];
        if (allPayments.length === 0) {
            const stored = localStorage.getItem('payments');
            if (stored) {
                try {
                    allPayments = JSON.parse(stored);
                } catch (e) {
                    allPayments = [];
                }
            }
        }

        const allAverias = window.averias || [];
        const monthPayments = allPayments.filter(p => 
            p.year === reportYear && 
            p.month === reportMonth
        );

        const detallePagos = props.map(prop => {
            const payment = monthPayments.find(p => p.propertyId === prop.id);
            const status = payment ? payment.status : 'pendiente';
            const amount = payment ? payment.amount : 0;
            const luzAmount = payment ? payment.luzAmount || 0 : 0;
            const aguaAmount = payment ? payment.aguaAmount || 0 : 0;
            const notas = payment ? payment.notes || '' : '';
            
            let pendiente = 0;
            if (status === 'abono') {
                pendiente = prop.rent + luzAmount + aguaAmount - amount;
            } else if (status === 'pendiente') {
                pendiente = prop.rent + luzAmount + aguaAmount;
            }
            
            const averiasPropiedad = allAverias.filter(a => a.propertyId === prop.id);
            const averiasTexto = averiasPropiedad.map(a => a.description).join('; ');
            
            return {
                property: prop.name,
                municipio: prop.municipio || '',
                rent: prop.rent,
                luzAmount: luzAmount,
                aguaAmount: aguaAmount,
                total: prop.rent + luzAmount + aguaAmount,
                amount: amount,
                status: status,
                pendiente: pendiente,
                notas: notas,
                averias: averiasTexto || 'Sin reparaciones'
            };
        });

        detallePagos.sort((a, b) => (a.municipio || '').localeCompare(b.municipio || ''));

        const htmlContent = generarReporteHTMLHorizontal(monthName, detallePagos);

        const ventana = window.open('', '_blank', 'width=1100,height=800');
        if (ventana) {
            ventana.document.write(htmlContent);
            ventana.document.close();
            showToast('✅ Reporte abierto. Usa "Guardar como PDF" en tu navegador.');
        } else {
            alert('⚠️ Por favor, permite ventanas emergentes.\n\nO usa el botón de imprimir del navegador.');
        }

    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error al generar el reporte: ' + error.message);
    }
}

// =============================================
// GENERAR HTML DEL REPORTE - COLUMNAS AJUSTADAS
// =============================================
function generarReporteHTMLHorizontal(monthName, detallePagos) {
    const groupedByMunicipio = {};
    detallePagos.forEach(p => {
        const key = p.municipio || 'Sin municipio';
        if (!groupedByMunicipio[key]) groupedByMunicipio[key] = [];
        groupedByMunicipio[key].push(p);
    });

    let totalRentas = 0, totalLuz = 0, totalAgua = 0, totalPagado = 0, totalPendiente = 0;
    detallePagos.forEach(p => {
        totalRentas += p.rent;
        totalLuz += p.luzAmount;
        totalAgua += p.aguaAmount;
        totalPagado += p.amount;
        totalPendiente += p.pendiente;
    });

    let totalesHtml = '';
    if (mostrarTotales) {
        totalesHtml = `
            <div class="totales-finales">
                <div class="item"><div class="label">💰 Total Rentas</div><div class="value">${formatCurrency(totalRentas)}</div></div>
                <div class="item"><div class="label">💡 Total Luz</div><div class="value">${formatCurrency(totalLuz)}</div></div>
                <div class="item"><div class="label">💧 Total Agua</div><div class="value">${formatCurrency(totalAgua)}</div></div>
                <div class="item"><div class="label">✅ Total Pagado</div><div class="value">${formatCurrency(totalPagado)}</div></div>
                <div class="item"><div class="label">⏳ Pendiente</div><div class="value">${formatCurrency(totalPendiente)}</div></div>
            </div>
        `;
    }

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Reporte Detallado - ${monthName} ${reportYear}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Arial, sans-serif; 
            padding: 15px 20px; 
            color: #2B2B2B;
            background: #FFFFFF;
            font-size: 11px;
        }
        .header { 
            border-bottom: 3px solid #2B2B2B; 
            padding-bottom: 10px; 
            margin-bottom: 15px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .header h1 { color: #2B2B2B; font-size: 18px; font-weight: 700; }
        .header .fecha { color: #666; font-size: 11px; }
        .subtitle { font-size: 14px; font-weight: 600; margin-bottom: 10px; }
        
        .municipio-section {
            margin-bottom: 15px;
            page-break-inside: avoid;
        }
        .municipio-title {
            background: #2B2B2B;
            color: white;
            padding: 4px 10px;
            border-radius: 4px;
            margin-bottom: 5px;
            font-size: 12px;
            font-weight: 600;
        }
        
        table { 
            width: 100%; 
            border-collapse: collapse; 
            font-size: 9.5px;
        }
        th { 
            background: #00C9A7; 
            color: white; 
            padding: 4px 4px; 
            text-align: left;
            font-weight: 600;
            white-space: nowrap;
        }
        td { 
            padding: 3px 4px; 
            border-bottom: 1px solid #EEEEEE;
            vertical-align: middle;
        }
        tr:nth-child(even) td { background: #FAFAFA; }
        
        .status-text { font-weight: 600; color: #2B2B2B; }
        .nota-cell { font-size: 8.5px; color: #555; max-width: 100px; word-wrap: break-word; }
        .reparacion-cell { font-size: 8.5px; color: #666; max-width: 120px; word-wrap: break-word; }
        
        /* 👈 PENDIENTE EN ROJO NEGRITA */
        .pendiente-cell {
            font-weight: 700;
            color: #FF3377;
            text-align: right;
        }
        
        .totales-finales {
            margin-top: 12px;
            padding: 8px 12px;
            background: #F8F9FA;
            border-radius: 4px;
            border: 2px solid #2B2B2B;
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 4px;
            font-weight: 600;
        }
        .totales-finales .item { text-align: center; }
        .totales-finales .label { font-size: 8px; color: #888; font-weight: 400; }
        .totales-finales .value { font-size: 12px; color: #2B2B2B; }
        
        @media print {
            body { padding: 10px 15px; }
            .municipio-section { page-break-inside: avoid; }
        }
        
        @page {
            size: Letter landscape;
            margin: 8mm 10mm;
        }

        .print-btn {
            display: block;
            margin: 20px auto;
            padding: 12px 30px;
            background: #FF3377;
            color: white;
            border: none;
            border-radius: 10px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(255,51,119,0.3);
        }
        .print-btn:hover {
            background: #E61A5C;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>📋 Reporte Detallado de Pagos</h1>
        <div class="fecha">${monthName} ${reportYear}</div>
    </div>

    <div class="subtitle">${monthName} ${reportYear}</div>

    ${Object.keys(groupedByMunicipio).sort().map(municipio => `
        <div class="municipio-section">
            <div class="municipio-title">🏛️ ${municipio}</div>
            <table>
                <thead>
                    <tr>
                        <th style="width: 9%;">Propiedad</th>
                        <th style="width: 8%; text-align: right;">Renta</th>
                        <th style="width: 8%; text-align: right;">Luz</th>
                        <th style="width: 8%; text-align: right;">Agua</th>
                        <th style="width: 9%; text-align: right;">Total</th>
                        <th style="width: 9%; text-align: right;">Pagado</th>
                        <th style="width: 10%; text-align: right;">Pendiente</th>
                        <th style="width: 10%;">Estatus</th>
                        <th style="width: 13%;">Notas</th>
                        <th style="width: 16%;">Reparaciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${groupedByMunicipio[municipio].map(p => `
                        <tr>
                            <td><strong>${p.property}</strong></td>
                            <td style="text-align: right;">${formatCurrency(p.rent)}</td>
                            <td style="text-align: right;">${formatCurrency(p.luzAmount)}</td>
                            <td style="text-align: right;">${formatCurrency(p.aguaAmount)}</td>
                            <td style="text-align: right; font-weight: 600;">${formatCurrency(p.total)}</td>
                            <td style="text-align: right; font-weight: 600;">${formatCurrency(p.amount)}</td>
                            <td class="pendiente-cell">${formatCurrency(p.pendiente)}</td>
                            <td class="status-text">${p.status === 'pagado' ? 'Pagado' : p.status === 'abono' ? 'Abono' : 'Pendiente'}</td>
                            <td class="nota-cell">${p.notas || '-'}</td>
                            <td class="reparacion-cell">${p.averias || 'Sin reparaciones'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `).join('')}

    ${totalesHtml}

    <button class="print-btn" onclick="window.print()">🖨️ Imprimir / Guardar como PDF</button>
    
    <script>
        setTimeout(function() {
            window.print();
        }, 1000);
    </script>
</body>
</html>
    `;
}

// =============================================
// TOAST
// =============================================
function showToast(message) {
    const existingToast = document.querySelector('.toast-message');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.innerHTML = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: #2B2B2B;
        color: white;
        padding: 12px 24px;
        border-radius: 12px;
        font-size: 14px;
        z-index: 2000;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        animation: slideUp 0.3s ease;
        max-width: 90%;
        text-align: center;
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// =============================================
// EXPORTAR FUNCIONES
// =============================================
window.renderReportes = renderReportes;
window.calculateStats = calculateStats;
window.changeReportMonth = changeReportMonth;
window.changeReportYear = changeReportYear;
window.abrirReporteImpresion = abrirReporteImpresion;
window.generarReporteHTMLHorizontal = generarReporteHTMLHorizontal;
window.mostrarTotales = mostrarTotales;
window.showToast = showToast;
