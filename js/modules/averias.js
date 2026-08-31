// =============================================
// MÓDULO DE AVERÍAS - REDISEÑO COMPLETO
// =============================================

let averias = [];
let editingAveriaId = null;
let averiaFilter = '';

function loadAverias() {
    const stored = localStorage.getItem('averias');
    if (stored) {
        try {
            averias = JSON.parse(stored);
        } catch (e) {
            averias = [];
        }
    } else {
        averias = [];
        saveAverias();
    }
    renderAverias();
}

function saveAverias() {
    localStorage.setItem('averias', JSON.stringify(averias));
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

function renderAverias() {
    const container = document.getElementById('averiasContainer');
    if (!container) return;

    const props = getProperties();
    
    const countEl = document.getElementById('averiasCount');
    if (countEl) {
        countEl.textContent = `${averias.length} registradas`;
    }

    if (props.length === 0) {
        container.innerHTML = `
            <div class="empty-state" style="padding: 40px;">
                <span class="empty-icon">🔧</span>
                <p style="font-size: 14px;">No hay propiedades registradas</p>
                <p style="font-size: 12px; color: #CCC;">Agrega propiedades para registrar averías</p>
            </div>
        `;
        return;
    }

    // Filtrar averías
    let filteredAverias = averias;
    if (averiaFilter) {
        const searchLower = averiaFilter.toLowerCase().trim();
        filteredAverias = averias.filter(a => {
            const prop = props.find(p => p.id === a.propertyId);
            const propertyName = (a.propertyName || '').toLowerCase();
            const tenantName = (prop ? prop.tenant : '').toLowerCase();
            const municipio = (prop ? prop.municipio : '').toLowerCase();
            const description = (a.description || '').toLowerCase();
            
            return propertyName.includes(searchLower) ||
                   tenantName.includes(searchLower) ||
                   municipio.includes(searchLower) ||
                   description.includes(searchLower);
        });
    }

    container.innerHTML = `
        <!-- Botón Nueva Avería y Buscador -->
        <div style="background: white; border-radius: 16px; padding: 14px 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); margin-bottom: 16px;">
            <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center;">
                <div style="flex: 2; min-width: 150px;">
                    <div style="font-size: 11px; color: #888; font-weight: 600; margin-bottom: 4px;">🔎 Buscar avería</div>
                    <input type="text" id="averiaSearchInput" 
                           placeholder="Por propiedad, inquilino, descripción..." 
                           oninput="filterAverias(this.value)"
                           style="width: 100%; padding: 10px 12px; border-radius: 12px; border: 2px solid #E8E8E8; font-size: 14px; background: white; outline: none;">
                </div>
                <div style="display: flex; align-items: end; gap: 8px; flex-wrap: wrap;">
                    <button onclick="abrirModalNuevaAveria()" 
                            style="padding: 10px 20px; border-radius: 12px; border: none; 
                                   background: #FF3377; color: white; font-weight: 600; font-size: 14px; cursor: pointer;
                                   box-shadow: 0 4px 12px rgba(255,51,119,0.3); white-space: nowrap;">
                        ➕ Nueva Avería
                    </button>
                </div>
            </div>
            ${averiaFilter ? `
                <div style="font-size: 12px; color: #888; margin-top: 6px;">
                    🔍 Mostrando ${filteredAverias.length} de ${averias.length}
                    <span onclick="clearAveriaFilter()" style="color: #FF3377; cursor: pointer; font-weight: 600; margin-left: 8px;">✕ Limpiar</span>
                </div>
            ` : `
                <div style="font-size: 12px; color: #888; margin-top: 6px;">
                    📋 Total: ${averias.length} averías registradas
                </div>
            `}
        </div>

        <!-- LISTA DE AVERÍAS -->
        ${filteredAverias.length === 0 ? `
            <div class="empty-state" style="padding: 40px 20px;">
                <span class="empty-icon" style="font-size: 48px;">${averiaFilter ? '🔍' : '📋'}</span>
                <p style="font-size: 14px; color: #666; margin-top: 8px;">
                    ${averiaFilter ? 'No hay averías que coincidan con la búsqueda' : 'No hay averías registradas'}
                </p>
                <p style="font-size: 12px; color: #CCC; margin-top: 4px;">
                    ${averiaFilter ? 'Prueba con otros términos' : 'Toca "Nueva Avería" para agregar una'}
                </p>
            </div>
        ` : `
            <div style="display: flex; flex-direction: column; gap: 10px; max-height: 400px; overflow-y: auto; padding-right: 4px;">
                ${filteredAverias.map(a => {
                    const prop = getProperties().find(p => p.id === a.propertyId);
                    const tenant = prop ? prop.tenant : 'Sin inquilino';
                    const municipio = prop ? prop.municipio : '';
                    
                    return `
                        <div style="background: white; border-radius: 14px; padding: 14px 16px; 
                                    box-shadow: 0 2px 8px rgba(0,0,0,0.06); 
                                    border-left: 5px solid #00C9A7;
                                    transition: all 0.2s ease;"
                             onmouseover="this.style.boxShadow='0 4px 16px rgba(0,0,0,0.1)'"
                             onmouseout="this.style.boxShadow='0 2px 8px rgba(0,0,0,0.06)'">
                            
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;">
                                <div style="flex: 1; cursor: pointer;" onclick="editarAveria('${a.id}')">
                                    <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                                        <span style="font-size: 16px; font-weight: 700; color: #2B2B2B;">${a.propertyName}</span>
                                        ${municipio ? `<span style="font-size: 11px; color: #888;">🏛️ ${municipio}</span>` : ''}
                                        <span style="font-size: 11px; background: #E8F8F5; color: #00C9A7; padding: 2px 10px; border-radius: 12px; font-weight: 600;">
                                            ${tenant}
                                        </span>
                                    </div>
                                    <div style="font-size: 14px; color: #2B2B2B; margin-top: 4px;">${a.description}</div>
                                    <div style="display: flex; gap: 12px; margin-top: 6px; font-size: 12px; color: #888; flex-wrap: wrap;">
                                        <span>📅 ${a.fecha}</span>
                                        ${a.notas ? `<span style="color: #999;">📝 ${a.notas}</span>` : ''}
                                    </div>
                                </div>
                                <div style="display: flex; gap: 6px; flex-shrink: 0;">
                                    <button onclick="event.stopPropagation(); editarAveria('${a.id}')" 
                                            style="background: none; border: none; font-size: 18px; cursor: pointer; padding: 4px 8px; border-radius: 8px; transition: background 0.2s;"
                                            onmouseover="this.style.backgroundColor='#E8F8F5'"
                                            onmouseout="this.style.backgroundColor='transparent'">
                                        ✏️
                                    </button>
                                    <button onclick="event.stopPropagation(); eliminarAveria('${a.id}')" 
                                            style="background: none; border: none; font-size: 18px; cursor: pointer; padding: 4px 8px; border-radius: 8px; transition: background 0.2s; color: #FF3377;"
                                            onmouseover="this.style.backgroundColor='#FFE8EE'"
                                            onmouseout="this.style.backgroundColor='transparent'">
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `}
    `;

    updateAveriasIndicator();
}

function clearAveriaFilter() {
    document.getElementById('averiaSearchInput').value = '';
    averiaFilter = '';
    renderAverias();
}

function filterAverias(value) {
    averiaFilter = value;
    renderAverias();
}

// =============================================
// NUEVA AVERÍA - CON SELECTOR DE PROPIEDAD
// =============================================
function abrirModalNuevaAveria() {
    const props = getProperties();
    
    if (props.length === 0) {
        alert('⚠️ No hay propiedades registradas. Agrega una propiedad primero.');
        return;
    }

    editingAveriaId = null;
    document.getElementById('averiaModalTitle').textContent = '➕ Nueva Avería';
    document.getElementById('averiaForm').reset();
    document.getElementById('averiaFecha').value = getCurrentDate();
    document.getElementById('averiaNotas').value = '';
    document.getElementById('averiaDescription').value = '';
    
    // Llenar el select de propiedades
    const select = document.getElementById('averiaPropertyId');
    select.innerHTML = `
        <option value="">Selecciona una propiedad...</option>
        ${props.map(p => `
            <option value="${p.id}">${p.name} ${p.tenant ? '- ' + p.tenant : ''} ${p.municipio ? '🏛️' + p.municipio : ''}</option>
        `).join('')}
    `;
    
    // Mostrar el campo de propiedad
    document.getElementById('propertyFieldGroup').style.display = 'block';
    
    openModal('averiaModal');
    
    setTimeout(() => {
        document.getElementById('averiaDescription').focus();
    }, 400);
}

// =============================================
// EDITAR AVERÍA
// =============================================
function editarAveria(id) {
    const averia = averias.find(a => a.id === id);
    if (!averia) {
        showToast('⚠️ Avería no encontrada');
        return;
    }

    editingAveriaId = id;
    document.getElementById('averiaModalTitle').textContent = '✏️ Editar Avería';

    document.getElementById('averiaPropertyId').value = averia.propertyId;
    document.getElementById('averiaDescription').value = averia.description;
    document.getElementById('averiaFecha').value = averia.fecha;
    document.getElementById('averiaNotas').value = averia.notas || '';

    // Ocultar el campo de propiedad en edición (no se puede cambiar)
    document.getElementById('propertyFieldGroup').style.display = 'none';

    openModal('averiaModal');
}

// =============================================
// GUARDAR AVERÍA (NUEVA O EDITADA)
// =============================================
function guardarAveria(event) {
    event.preventDefault();

    const propertyId = document.getElementById('averiaPropertyId').value;
    const description = document.getElementById('averiaDescription').value.trim();
    const fecha = document.getElementById('averiaFecha').value;
    const notas = document.getElementById('averiaNotas').value.trim();

    console.log('💾 Guardando avería:', { propertyId, description, fecha, notas });

    // Validaciones
    if (!propertyId) {
        alert('⚠️ Por favor, selecciona una propiedad de la lista');
        document.getElementById('averiaPropertyId').focus();
        return;
    }

    if (!description) {
        alert('⚠️ Por favor, describe la avería');
        document.getElementById('averiaDescription').focus();
        return;
    }

    const props = getProperties();
    const prop = props.find(p => p.id === propertyId);
    if (!prop) {
        alert('⚠️ Propiedad no encontrada');
        return;
    }

    const averiaData = {
        id: editingAveriaId || generateId(),
        propertyId: propertyId,
        propertyName: prop.name,
        description: description,
        fecha: fecha || getCurrentDate(),
        notas: notas || ''
    };

    if (editingAveriaId) {
        const index = averias.findIndex(a => a.id === editingAveriaId);
        if (index !== -1) {
            averias[index] = averiaData;
        }
    } else {
        averias.push(averiaData);
    }

    saveAverias();
    closeModal('averiaModal');
    renderAverias();
    
    showToast(`✅ Avería ${editingAveriaId ? 'actualizada' : 'registrada'} correctamente`);
}

// =============================================
// ELIMINAR AVERÍA
// =============================================
function eliminarAveria(id) {
    const averia = averias.find(a => a.id === id);
    if (!averia) return;

    if (!confirm(`¿Eliminar la avería de "${averia.propertyName}"?\n\n"${averia.description}"`)) return;

    averias = averias.filter(a => a.id !== id);
    saveAverias();
    renderAverias();
    showToast('🗑️ Avería eliminada');
}

// =============================================
// ACTUALIZAR INDICADOR
// =============================================
function updateAveriasIndicator() {
    const issuesCount = document.getElementById('issuesCount');
    if (issuesCount) {
        issuesCount.textContent = averias.length;
    }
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
window.averias = averias;
window.loadAverias = loadAverias;
window.saveAverias = saveAverias;
window.renderAverias = renderAverias;
window.filterAverias = filterAverias;
window.clearAveriaFilter = clearAveriaFilter;
window.abrirModalNuevaAveria = abrirModalNuevaAveria;
window.editarAveria = editarAveria;
window.guardarAveria = guardarAveria;
window.eliminarAveria = eliminarAveria;
window.updateAveriasIndicator = updateAveriasIndicator;
window.showToast = showToast;