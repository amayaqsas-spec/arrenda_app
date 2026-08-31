// =============================================
// MÓDULO DE INMUEBLES - SIN DATOS DE EJEMPLO
// =============================================

let properties = [];
let editingPropertyId = null;
let currentFilter = 'todos';
let filterValue = '';

function loadProperties() {
    const stored = localStorage.getItem('properties');
    if (stored) {
        try {
            properties = JSON.parse(stored);
        } catch (e) {
            properties = [];
        }
    } else {
        properties = [];
        saveProperties();
    }
    renderProperties();
    renderPropertyFilters();
}

function saveProperties() {
    localStorage.setItem('properties', JSON.stringify(properties));
}

function getUniqueValues(field) {
    const values = properties.map(p => p[field]).filter(v => v && v.trim() !== '');
    return [...new Set(values)].sort();
}

function renderPropertyFilters() {
    const container = document.getElementById('propertyFiltersContainer');
    if (!container) return;

    const colonias = getUniqueValues('colonia');
    const municipios = getUniqueValues('municipio');

    container.innerHTML = `
        <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; align-items: center;">
            <button class="filter-btn ${currentFilter === 'todos' ? 'active' : ''}" 
                    onclick="applyFilter('todos', '')" 
                    style="padding: 6px 14px; border-radius: 20px; border: 2px solid #00C9A7; 
                           background: ${currentFilter === 'todos' ? '#00C9A7' : 'transparent'};
                           color: ${currentFilter === 'todos' ? 'white' : '#00C9A7'};
                           font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.2s;">
                📋 Todos
            </button>
            
            ${colonias.length > 0 ? `
                <select onchange="applyFilter('colonia', this.value)" 
                        style="padding: 6px 12px; border-radius: 20px; border: 2px solid #E0E0E0; 
                               font-size: 12px; background: white; min-width: 120px;">
                    <option value="">🏘️ Filtrar por Colonia</option>
                    ${colonias.map(c => `<option value="${c}">${c}</option>`).join('')}
                </select>
            ` : ''}
            
            ${municipios.length > 0 ? `
                <select onchange="applyFilter('municipio', this.value)" 
                        style="padding: 6px 12px; border-radius: 20px; border: 2px solid #E0E0E0; 
                               font-size: 12px; background: white; min-width: 120px;">
                    <option value="">🏛️ Filtrar por Municipio</option>
                    ${municipios.map(m => `<option value="${m}">${m}</option>`).join('')}
                </select>
            ` : ''}
            
            <span id="propertyCount" style="font-size: 12px; color: #888; margin-left: auto;">
                ${properties.length} propiedades
            </span>
        </div>
    `;
}

function applyFilter(type, value) {
    currentFilter = type;
    filterValue = value;
    renderPropertyFilters();
    renderProperties();
}

function renderProperties() {
    const container = document.getElementById('propertyListContainer');

    let filteredProperties = properties;
    if (currentFilter === 'colonia' && filterValue) {
        filteredProperties = properties.filter(p => p.colonia === filterValue);
    } else if (currentFilter === 'municipio' && filterValue) {
        filteredProperties = properties.filter(p => p.municipio === filterValue);
    }

    const countEl = document.getElementById('propertyCount');
    if (countEl) {
        countEl.textContent = `${filteredProperties.length} propiedades`;
    }

    if (filteredProperties.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🏠</span>
                <p>No hay propiedades registradas</p>
                <p style="font-size: 12px; margin-top: 8px; color: #CCC;">Toca "+ Nuevo" para agregar una</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredProperties.map(prop => `
        <div class="property-card" style="position: relative; padding-right: 50px;">
            <div onclick="editProperty('${prop.id}')" style="flex: 1; cursor: pointer;">
                <div class="property-name">${prop.name}</div>
                <div class="property-address">${prop.address || 'Sin dirección'}</div>
                ${prop.colonia || prop.municipio ? `
                    <div style="font-size: 12px; color: #888; margin-top: 2px;">
                        ${prop.colonia ? `🏘️ ${prop.colonia}` : ''}
                        ${prop.municipio ? ` · 🏛️ ${prop.municipio}` : ''}
                        ${prop.codigoPostal ? ` · 📮 ${prop.codigoPostal}` : ''}
                    </div>
                ` : ''}
                ${prop.tenant ? `<div class="property-tenant">👤 ${prop.tenant}</div>` : ''}
                <div class="property-rent">${formatCurrency(prop.rent)}</div>
                <span class="property-type">${getTypeLabel(prop.type)}</span>
            </div>
            <button onclick="deleteProperty('${prop.id}')" 
                    style="position: absolute; top: 12px; right: 12px; 
                           background: none; border: none; font-size: 20px; 
                           cursor: pointer; color: #FF3377; 
                           padding: 4px 8px; border-radius: 8px;
                           transition: all 0.2s ease;"
                    onmouseover="this.style.backgroundColor='#FFE8EE'"
                    onmouseout="this.style.backgroundColor='transparent'">
                🗑️
            </button>
        </div>
    `).join('');
}

function deleteProperty(id) {
    const prop = properties.find(p => p.id === id);
    if (!prop) return;

    if (!confirm(`¿Estás seguro de que quieres eliminar "${prop.name}"?\n\nEsta acción no se puede deshacer.`)) return;

    properties = properties.filter(p => p.id !== id);
    saveProperties();

    if (window.payments) {
        window.payments = window.payments.filter(p => p.propertyId !== id);
        if (window.savePayments) {
            window.savePayments();
        }
    }

    renderPropertyFilters();
    renderProperties();
    updateIndicators();
    showToast(`✅ "${prop.name}" eliminada correctamente`);
}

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

function showAddProperty() {
    editingPropertyId = null;
    document.getElementById('propertyModalTitle').textContent = 'Nuevo Inmueble';
    document.getElementById('propertyForm').reset();
    document.getElementById('propColonia').value = '';
    document.getElementById('propMunicipio').value = '';
    document.getElementById('propCodigoPostal').value = '';
    openModal('propertyModal');
}

function editProperty(id) {
    const prop = properties.find(p => p.id === id);
    if (!prop) return;

    editingPropertyId = id;
    document.getElementById('propertyModalTitle').textContent = 'Editar Inmueble';

    document.getElementById('propName').value = prop.name;
    document.getElementById('propAddress').value = prop.address || '';
    document.getElementById('propColonia').value = prop.colonia || '';
    document.getElementById('propMunicipio').value = prop.municipio || '';
    document.getElementById('propCodigoPostal').value = prop.codigoPostal || '';
    document.getElementById('propType').value = prop.type;
    document.getElementById('propRent').value = prop.rent;
    document.getElementById('propTenant').value = prop.tenant || '';
    document.getElementById('propPhone').value = prop.phone || '';
    document.getElementById('propCutDay').value = prop.cutDay || '';
    document.getElementById('propContractEnd').value = prop.contractEnd || '';

    openModal('propertyModal');
}

function saveProperty(event) {
    event.preventDefault();

    const name = document.getElementById('propName').value.trim();
    const address = document.getElementById('propAddress').value.trim();
    const colonia = document.getElementById('propColonia').value.trim();
    const municipio = document.getElementById('propMunicipio').value.trim();
    const codigoPostal = document.getElementById('propCodigoPostal').value.trim();
    const type = document.getElementById('propType').value;
    const rent = parseFloat(document.getElementById('propRent').value);
    const tenant = document.getElementById('propTenant').value.trim();
    const phone = document.getElementById('propPhone').value.trim();
    const cutDay = parseInt(document.getElementById('propCutDay').value) || null;
    const contractEnd = document.getElementById('propContractEnd').value || null;

    if (!name || !rent) {
        alert('Por favor, completa los campos obligatorios (*)');
        return;
    }

    const propertyData = {
        id: editingPropertyId || generateId(),
        name,
        address,
        colonia,
        municipio,
        codigoPostal,
        type,
        rent,
        tenant,
        phone,
        cutDay,
        contractEnd
    };

    if (editingPropertyId) {
        const index = properties.findIndex(p => p.id === editingPropertyId);
        if (index !== -1) {
            properties[index] = propertyData;
        }
    } else {
        properties.push(propertyData);
    }

    saveProperties();
    renderPropertyFilters();
    renderProperties();
    closeModal('propertyModal');
    updateIndicators();
    showToast(`✅ "${propertyData.name}" guardada correctamente`);
}

function updateIndicators() {
    const now = new Date();
    const thirtyDays = new Date(now);
    thirtyDays.setDate(now.getDate() + 30);

    let contractsExpiring = 0;
    properties.forEach(prop => {
        if (prop.contractEnd) {
            const endDate = new Date(prop.contractEnd);
            if (endDate >= now && endDate <= thirtyDays) {
                contractsExpiring++;
            }
        }
    });

    const contractsCount = document.getElementById('contractsCount');
    if (contractsCount) contractsCount.textContent = contractsExpiring;

    const bannerSummary = document.getElementById('bannerSummary');
    if (bannerSummary) {
        if (contractsExpiring > 0) {
            bannerSummary.textContent = `⚠️ ${contractsExpiring} contrato(s) por vencer en 30 días`;
        } else {
            bannerSummary.textContent = '✅ Todos los contratos al día';
        }
    }
}

// =============================================
// EXPORTAR FUNCIONES
// =============================================
window.properties = properties;
window.loadProperties = loadProperties;
window.saveProperties = saveProperties;
window.renderPropertyFilters = renderPropertyFilters;
window.renderProperties = renderProperties;
window.applyFilter = applyFilter;
window.deleteProperty = deleteProperty;
window.showAddProperty = showAddProperty;
window.editProperty = editProperty;
window.saveProperty = saveProperty;
window.updateIndicators = updateIndicators;
window.showToast = showToast;