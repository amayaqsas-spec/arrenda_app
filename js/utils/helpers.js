// =============================================
// UTILIDADES Y FUNCIONES DE AYUDA
// =============================================

// Obtener etiqueta de tipo de propiedad
function getTypeLabel(type) {
    const types = {
        'departamento': 'Departamento',
        'accesoria': 'Accesoria',
        'casa': 'Casa'
    };
    return types[type] || type;
}

// Manejo de modales
function openModal(id) {
    document.getElementById(id).classList.add('visible');
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    document.getElementById(id).classList.remove('visible');
    document.body.style.overflow = 'auto';
}

// Cerrar modal al hacer clic fuera
document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('visible');
            document.body.style.overflow = 'auto';
        }
    });
});

// Formatear moneda
function formatCurrency(amount) {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 2
    }).format(amount);
}

// Generar ID único
function generateId() {
    return Date.now() + Math.random().toString(36).substr(2, 9);
}

// Validar email simple
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Obtener fecha actual formateada
function getCurrentDate() {
    return new Date().toISOString().split('T')[0];
}

// Mostrar alerta personalizada
function showAlert(message, type = 'info') {
    // Implementación simple
    alert(message);
}

// =============================================
// EXPORTAR FUNCIONES (para uso global)
// =============================================
window.getTypeLabel = getTypeLabel;
window.openModal = openModal;
window.closeModal = closeModal;
window.formatCurrency = formatCurrency;
window.generateId = generateId;
window.isValidEmail = isValidEmail;
window.getCurrentDate = getCurrentDate;
window.showAlert = showAlert;