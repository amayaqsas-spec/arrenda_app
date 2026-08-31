// =============================================
// MÓDULO DE CONTROL DE PAGOS - REDISEÑADO
// =============================================

let payments = [];
let selectedPropertyId = null;
let selectedYear = new Date().getFullYear();
let selectedMonth = new Date().getMonth();
let paymentFilterMunicipio = '';
let paymentSearchTenant = '';

function loadPayments() {
    const stored = localStorage.getItem('payments');
    if (stored) {
        try {
            payments = JSON.parse(stored);
        } catch (e) {
            payments = [];
        }
    } else {
        payments = [];
        savePayments();
    }
    renderPaymentFilters();
    renderPaymentSelector();
    renderPaymentContent();
}

function savePayments() {
    localStorage.setItem('payments', JSON.stringify(payments));
}

function getProperties() {
    if (window.properties && Array.isArray(window.properties)) {
        return window.properties;
    }
    const stored = localStorage.getItem('properties');
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            return [];
        }
    }
    return [];
}

function getUniqueMunicipios() {
    const props = getProperties();
    const municipios = props.map(p => p.municipio).filter(m => m && m.trim() !== '');
    return [...new Set(municipios)].sort();
}

function getFilteredProperties() {
    let props = getProperties();
    if (paymentFilterMunicipio) {
        props = props.filter(p => p.municipio === paymentFilterMunicipio);
    }
    if (paymentSearchTenant) {
        props = props.filter(p => 
            p.tenant && p.tenant.toLowerCase().includes(paymentSearchTenant)
        );
    }
    return props;
}

function renderPaymentFilters() {
    const container = document.getElementById('paymentFiltersContainer');
    if (!container) return;

    const municipios = getUniqueMunicipios();

    container.innerHTML = `
        <div style="background: white; border-radius: 16px; padding: 14px 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); margin-bottom: 16px;">
            <div style="display: flex; flex-direction: column; gap: 10px;">
                <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <div style="flex: 1; min-width: 130px;">
                        <div style="font-size: 11px; color: #888; font-weight: 600; margin-bottom: 4px;">🏛️ Municipio</div>
                        <select id="paymentFilterMunicipio" onchange="applyPaymentFilter('municipio', this.value)" 
                                style="width: 100%; padding: 10px 12px; border-radius: 12px; border: 2px solid #E8E8E8; font-size: 14px; background: white; outline: none;">
                            <option value="">Todos</option>
                            ${municipios.map(m => `<option value="${m}">${m}</option>`).join('')}
                        </select>
                    </div>
                    <div style="flex: 2; min-width: 150px;">
                        <div style="font-size: 11px; color: #888; font-weight: 600; margin-bottom: 4px;">🔎 Inquilino</div>
                        <input type="text" id="paymentSearchTenant" 
                               placeholder="Buscar por nombre..." 
                               oninput="applyPaymentFilter('search', this.value)"
                               style="width: 100%; padding: 10px 12px; border-radius: 12px; border: 2px solid #E8E8E8; font-size: 14px; background: white; outline: none;">
                    </div>
                    <div style="display: flex; align-items: end; gap: 8px;">
                        <button onclick="clearPaymentFilters()" 
                                style="padding: 10px 18px; border-radius: 12px; border: 2px solid #FF3377; 
                                       background: transparent; color: #FF3377; font-size: 13px; font-weight: 600; cursor: pointer;">
                            ✕ Limpiar
                        </button>
                    </div>
                </div>
                <div style="font-size: 12px; color: #999;">
                    <span id="paymentFilterInfo">📋 Mostrando todas las propiedades</span>
                </div>
            </div>
        </div>
    `;
}

function applyPaymentFilter(type, value) {
    if (type === 'municipio') {
        paymentFilterMunicipio = value;
    } else if (type === 'search') {
        paymentSearchTenant = value.toLowerCase();
    }
    renderPaymentSelector();
    renderPaymentContent();
    updatePaymentFilterInfo();
}

function clearPaymentFilters() {
    paymentFilterMunicipio = '';
    paymentSearchTenant = '';
    const municipioSelect = document.getElementById('paymentFilterMunicipio');
    const searchInput = document.getElementById('paymentSearchTenant');
    if (municipioSelect) municipioSelect.value = '';
    if (searchInput) searchInput.value = '';
    renderPaymentSelector();
    renderPaymentContent();
    updatePaymentFilterInfo();
}

function updatePaymentFilterInfo() {
    const infoEl = document.getElementById('paymentFilterInfo');
    if (!infoEl) return;
    const props = getFilteredProperties();
    const totalProps = getProperties().length;
    let info = `📋 Mostrando ${props.length} de ${totalProps} propiedades`;
    if (paymentFilterMunicipio) info += ` · 🏛️ ${paymentFilterMunicipio}`;
    if (paymentSearchTenant) info += ` · 🔎 "${paymentSearchTenant}"`;
    infoEl.textContent = info;
}

function renderPaymentSelector() {
    const container = document.getElementById('paymentSelectorContainer');
    if (!container) return;

    const props = getFilteredProperties();
    
    if (props.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 30px 20px;">
                <span class="empty-icon" style="font-size: 40px;">🔍</span>
                <p style="font-size: 14px; color: #666;">No hay propiedades que coincidan con los filtros</p>
            </div>
        `;
        return;
    }

    if (!selectedPropertyId || !props.find(p => p.id === selectedPropertyId)) {
        selectedPropertyId = props[0].id;
    }

    const currentYear = new Date().getFullYear();
    const years = [];
    for (let y = 2020; y <= currentYear + 1; y++) years.push(y);

    container.innerHTML = `
        <div style="background: white; border-radius: 16px; padding: 14px 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06);">
            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 12px;">
                <div>
                    <div style="font-size: 11px; color: #888; font-weight: 600; margin-bottom: 4px;">📋 Propiedad</div>
                    <select id="paymentPropertySelect" onchange="changePaymentProperty()" 
                            style="width: 100%; padding: 10px 12px; border-radius: 12px; border: 2px solid #E8E8E8; font-size: 14px; background: white; outline: none;">
                        ${props.map(p => `
                            <option value="${p.id}" ${p.id === selectedPropertyId ? 'selected' : ''}>
                                ${p.name} ${p.tenant ? '- ' + p.tenant : ''}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div>
                    <div style="font-size: 11px; color: #888; font-weight: 600; margin-bottom: 4px;">📅 Año</div>
                    <select id="paymentYearSelect" onchange="changePaymentYear()" 
                            style="width: 100%; padding: 10px 12px; border-radius: 12px; border: 2px solid #E8E8E8; font-size: 14px; background: white; outline: none;">
                        ${years.map(y => `
                            <option value="${y}" ${y === selectedYear ? 'selected' : ''}>
                                ${y}
                            </option>
                        `).join('')}
                    </select>
                </div>
            </div>
        </div>
    `;

    renderPaymentContent();
}

function changePaymentProperty() {
    const select = document.getElementById('paymentPropertySelect');
    if (select) {
        selectedPropertyId = select.value;
        renderPaymentContent();
    }
}

function changePaymentYear() {
    const select = document.getElementById('paymentYearSelect');
    if (select) {
        selectedYear = parseInt(select.value);
        renderPaymentContent();
    }
}

function renderPaymentContent() {
    const container = document.getElementById('paymentContentContainer');
    if (!container) return;

    const props = getFilteredProperties();
    if (props.length === 0) {
        container.innerHTML = '';
        return;
    }

    const prop = props.find(p => p.id === selectedPropertyId);
    if (!prop) {
        container.innerHTML = `<p style="text-align: center; color: #999; padding: 20px;">Propiedad no encontrada</p>`;
        return;
    }

    const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const payment = getPayment(selectedPropertyId, selectedYear, selectedMonth);
    const monthName = months[selectedMonth];
    
    let status = 'pendiente';
    let amount = 0;
    let luzAmount = 0;
    let aguaAmount = 0;
    let notes = '';
    let paymentDate = '';
    
    if (payment) {
        status = payment.status || 'pendiente';
        amount = payment.amount || 0;
        luzAmount = payment.luzAmount || 0;
        aguaAmount = payment.aguaAmount || 0;
        notes = payment.notes || '';
        paymentDate = payment.paymentDate || '';
    }

    let totalRent = prop.rent + luzAmount + aguaAmount;

    // Info de la propiedad
    container.innerHTML = `
        <!-- Cabecera de propiedad -->
        <div style="background: linear-gradient(135deg, #00C9A7, #008F7A); border-radius: 16px; padding: 14px 18px; margin-bottom: 16px; color: white;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
                <div>
                    <div style="font-size: 12px; opacity: 0.8;">🏢 ${prop.type === 'departamento' ? 'Departamento' : prop.type === 'casa' ? 'Casa' : 'Accesoria'}</div>
                    <div style="font-size: 18px; font-weight: 700;">${prop.name}</div>
                    ${prop.tenant ? `<div style="font-size: 14px; opacity: 0.9; margin-top: 2px;">👤 ${prop.tenant}</div>` : ''}
                </div>
                <div style="text-align: right;">
                    <div style="font-size: 11px; opacity: 0.8;">📍 Ubicación</div>
                    <div style="font-size: 14px; font-weight: 600;">${prop.municipio || 'Sin municipio'}</div>
                    ${prop.colonia ? `<div style="font-size: 12px; opacity: 0.8;">${prop.colonia}</div>` : ''}
                </div>
            </div>
        </div>

        <!-- Selector de mes -->
        <div style="background: white; border-radius: 16px; padding: 14px 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); margin-bottom: 16px;">
            <div style="display: flex; gap: 12px; align-items: end; flex-wrap: wrap;">
                <div style="flex: 2; min-width: 150px;">
                    <div style="font-size: 11px; color: #888; font-weight: 600; margin-bottom: 4px;">📅 Mes</div>
                    <select id="paymentMonthSelect" onchange="changePaymentMonth()" 
                            style="width: 100%; padding: 10px 12px; border-radius: 12px; border: 2px solid #E8E8E8; font-size: 14px; background: white; outline: none;">
                        ${months.map((m, i) => `
                            <option value="${i}" ${i === selectedMonth ? 'selected' : ''}>
                                ${m} ${selectedYear}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <button onclick="abrirModalPago()" 
                        style="padding: 10px 20px; border-radius: 12px; border: none; 
                               background: #FF3377; color: white; font-weight: 600; font-size: 14px; cursor: pointer;
                               box-shadow: 0 4px 12px rgba(255,51,119,0.3); white-space: nowrap;">
                    📝 Registrar Pago
                </button>
            </div>
        </div>

        <!-- Resumen del mes seleccionado -->
        <div style="background: white; border-radius: 16px; padding: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <div style="font-size: 16px; font-weight: 700; color: #2B2B2B;">${monthName} ${selectedYear}</div>
                <div style="font-size: 12px; padding: 4px 12px; border-radius: 20px; 
                            background: ${status === 'pagado' ? '#E8F8F5' : status === 'abono' ? '#FFF8E1' : '#F5F5F5'};
                            color: ${status === 'pagado' ? '#00C9A7' : status === 'abono' ? '#FFD143' : '#999'};
                            font-weight: 600;">
                    ${status === 'pagado' ? '✅ Pagado' : status === 'abono' ? '🟡 Abono' : '⬜ Pendiente'}
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px;">
                <div style="background: #F8F9FA; border-radius: 10px; padding: 10px; text-align: center;">
                    <div style="font-size: 10px; color: #888;">Renta Base</div>
                    <div style="font-size: 16px; font-weight: 700; color: #2B2B2B;">${formatCurrency(prop.rent)}</div>
                </div>
                <div style="background: #F8F9FA; border-radius: 10px; padding: 10px; text-align: center;">
                    <div style="font-size: 10px; color: #888;">💡 Luz</div>
                    <div style="font-size: 16px; font-weight: 700; color: #FFD143;">${formatCurrency(luzAmount)}</div>
                </div>
                <div style="background: #F8F9FA; border-radius: 10px; padding: 10px; text-align: center;">
                    <div style="font-size: 10px; color: #888;">💧 Agua</div>
                    <div style="font-size: 16px; font-weight: 700; color: #00C9A7;">${formatCurrency(aguaAmount)}</div>
                </div>
            </div>
            
            <div style="margin-top: 12px; padding-top: 12px; border-top: 2px solid #F0F0F0; display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 14px; color: #666;">💰 Total Pagado</span>
                <span style="font-size: 20px; font-weight: 700; color: #FF3377;">${formatCurrency(amount)}</span>
            </div>
            
            ${notes ? `<div style="margin-top: 8px; font-size: 12px; color: #888;">📝 ${notes}</div>` : ''}
            ${paymentDate ? `<div style="font-size: 11px; color: #999; margin-top: 4px;">📅 ${paymentDate}</div>` : ''}
        </div>
    `;
}

function changePaymentMonth() {
    const select = document.getElementById('paymentMonthSelect');
    if (select) {
        selectedMonth = parseInt(select.value);
        renderPaymentContent();
    }
}

function abrirModalPago() {
    const props = getFilteredProperties();
    const prop = props.find(p => p.id === selectedPropertyId);
    if (!prop) {
        alert('Propiedad no encontrada');
        return;
    }

    const payment = getPayment(selectedPropertyId, selectedYear, selectedMonth);
    
    let status = 'pendiente';
    let amount = 0;
    let luzAmount = 0;
    let aguaAmount = 0;
    let notes = '';
    let paymentDate = '';
    
    if (payment) {
        status = payment.status || 'pendiente';
        amount = payment.amount || 0;
        luzAmount = payment.luzAmount || 0;
        aguaAmount = payment.aguaAmount || 0;
        notes = payment.notes || '';
        paymentDate = payment.paymentDate || '';
    }

    const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    const monthName = months[selectedMonth];
    let totalRent = prop.rent + luzAmount + aguaAmount;

    document.getElementById('paymentModalTitle').textContent = `${monthName} ${selectedYear} - ${prop.name}`;
    document.getElementById('paymentPropName').textContent = prop.name;
    document.getElementById('paymentPropTenant').textContent = prop.tenant || 'Sin inquilino';
    document.getElementById('paymentPropMunicipio').textContent = prop.municipio || 'Sin municipio';
    document.getElementById('paymentMonthDisplay').textContent = `${monthName} ${selectedYear}`;
    document.getElementById('paymentBaseRent').textContent = formatCurrency(prop.rent);
    document.getElementById('paymentTotalRent').textContent = formatCurrency(totalRent);

    document.getElementById('paymentLuzAmount').value = luzAmount > 0 ? luzAmount : 0;
    document.getElementById('paymentAguaAmount').value = aguaAmount > 0 ? aguaAmount : 0;

    document.querySelectorAll('input[name="paymentStatus"]').forEach(radio => {
        radio.checked = radio.value === status;
    });

    togglePaymentFields();

    document.getElementById('paymentAmount').value = amount > 0 ? amount : totalRent;
    document.getElementById('paymentDate').value = paymentDate || getCurrentDate();
    document.getElementById('paymentNotes').value = notes || '';

    updatePaymentTotal();
    openModal('paymentModal');
}

function getPayment(propertyId, year, month) {
    return payments.find(p => 
        p.propertyId === propertyId && 
        p.year === year && 
        p.month === month
    );
}

function updatePaymentTotal() {
    const baseRentText = document.getElementById('paymentBaseRent').textContent;
    const baseRent = parseFloat(baseRentText.replace(/[^0-9.]/g, '')) || 0;
    const luzAmount = parseFloat(document.getElementById('paymentLuzAmount').value) || 0;
    const aguaAmount = parseFloat(document.getElementById('paymentAguaAmount').value) || 0;
    const total = baseRent + luzAmount + aguaAmount;
    document.getElementById('paymentTotalRent').textContent = formatCurrency(total);
    
    const amountField = document.getElementById('paymentAmount');
    const currentAmount = parseFloat(amountField.value) || 0;
    if (currentAmount === 0 || amountField.value === '') {
        amountField.value = total;
    }
}

function togglePaymentFields() {
    const status = document.querySelector('input[name="paymentStatus"]:checked');
    if (!status) return;

    const amountField = document.getElementById('paymentAmount');
    const dateField = document.getElementById('paymentDate');
    const notesField = document.getElementById('paymentNotes');
    const luzField = document.getElementById('paymentLuzAmount');
    const aguaField = document.getElementById('paymentAguaAmount');

    if (status.value === 'pagado' || status.value === 'abono') {
        amountField.disabled = false;
        dateField.disabled = false;
        notesField.disabled = false;
        luzField.disabled = false;
        aguaField.disabled = false;
        amountField.style.opacity = '1';
        dateField.style.opacity = '1';
        notesField.style.opacity = '1';
        luzField.style.opacity = '1';
        aguaField.style.opacity = '1';
    } else {
        amountField.disabled = true;
        dateField.disabled = true;
        notesField.disabled = true;
        luzField.disabled = true;
        aguaField.disabled = true;
        amountField.style.opacity = '0.5';
        dateField.style.opacity = '0.5';
        notesField.style.opacity = '0.5';
        luzField.style.opacity = '0.5';
        aguaField.style.opacity = '0.5';
        amountField.value = 0;
        dateField.value = '';
        notesField.value = '';
        luzField.value = 0;
        aguaField.value = 0;
    }
}

function savePayment() {
    const status = document.querySelector('input[name="paymentStatus"]:checked');
    if (!status) {
        alert('Selecciona un estatus de pago');
        return;
    }

    const props = getFilteredProperties();
    const prop = props.find(p => p.id === selectedPropertyId);
    if (!prop) {
        alert('Propiedad no encontrada');
        return;
    }

    const amount = parseFloat(document.getElementById('paymentAmount').value) || 0;
    const luzAmount = parseFloat(document.getElementById('paymentLuzAmount').value) || 0;
    const aguaAmount = parseFloat(document.getElementById('paymentAguaAmount').value) || 0;
    const paymentDate = document.getElementById('paymentDate').value;
    const notes = document.getElementById('paymentNotes').value.trim();

    if (status.value !== 'pendiente' && (amount <= 0 || !paymentDate)) {
        alert('Por favor, ingresa el monto y la fecha de pago');
        return;
    }

    const existingIndex = payments.findIndex(p => 
        p.propertyId === selectedPropertyId && 
        p.year === selectedYear && 
        p.month === selectedMonth
    );

    const paymentData = {
        id: existingIndex !== -1 ? payments[existingIndex].id : generateId(),
        propertyId: selectedPropertyId,
        year: selectedYear,
        month: selectedMonth,
        status: status.value,
        amount: amount,
        luzAmount: luzAmount,
        aguaAmount: aguaAmount,
        paymentDate: status.value !== 'pendiente' ? paymentDate : null,
        notes: notes || (status.value === 'pagado' ? 'Pago completo' : 
                        status.value === 'abono' ? 'Abono parcial' : 'Pendiente de pago')
    };

    if (existingIndex !== -1) {
        payments[existingIndex] = paymentData;
    } else {
        payments.push(paymentData);
    }

    savePayments();
    closeModal('paymentModal');
    renderPaymentContent();
    
    if (window.updateIndicators) {
        window.updateIndicators();
    }
}

// =============================================
// EXPORTAR FUNCIONES
// =============================================
window.payments = payments;
window.loadPayments = loadPayments;
window.savePayments = savePayments;
window.getProperties = getProperties;
window.getFilteredProperties = getFilteredProperties;
window.renderPaymentFilters = renderPaymentFilters;
window.renderPaymentSelector = renderPaymentSelector;
window.renderPaymentContent = renderPaymentContent;
window.changePaymentProperty = changePaymentProperty;
window.changePaymentYear = changePaymentYear;
window.changePaymentMonth = changePaymentMonth;
window.applyPaymentFilter = applyPaymentFilter;
window.clearPaymentFilters = clearPaymentFilters;
window.abrirModalPago = abrirModalPago;
window.togglePaymentFields = togglePaymentFields;
window.savePayment = savePayment;
window.updatePaymentTotal = updatePaymentTotal;