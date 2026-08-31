// =============================================
// NAVEGACIÓN INFERIOR
// =============================================

(function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // Actualizar clase activa
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            const section = this.dataset.section;
            console.log(`📱 Navegando a: ${section}`);

            // === OCULTAR TODOS LOS MÓDULOS ===
            document.querySelectorAll('.module-section').forEach(mod => {
                mod.classList.remove('active');
                mod.style.display = 'none';
            });

            // === OBTENER ELEMENTOS DEL DASHBOARD ===
            const greetingSection = document.querySelector('.greeting-section');
            const highlightBanner = document.querySelector('.highlight-banner');
            const indicatorsGrid = document.querySelector('.indicators-grid');
            const saldosContainer = document.getElementById('saldosPendientesContainer');
            const averiasContainer = document.getElementById('averiasDashboardContainer');

            // === MOSTRAR EL MÓDULO CORRESPONDIENTE ===
            if (section === 'dashboard') {
                // Mostrar dashboard
                if (greetingSection) greetingSection.style.display = 'block';
                if (highlightBanner) highlightBanner.style.display = 'block';
                if (indicatorsGrid) indicatorsGrid.style.display = 'grid';
                if (saldosContainer) saldosContainer.style.display = 'block';
                if (averiasContainer) averiasContainer.style.display = 'block';
                
                // Actualizar datos del dashboard
                renderSaldosPendientes();
                renderDashboardAverias();
            } else {
                // === OCULTAR TODOS LOS ELEMENTOS DEL DASHBOARD ===
                if (greetingSection) greetingSection.style.display = 'none';
                if (highlightBanner) highlightBanner.style.display = 'none';
                if (indicatorsGrid) indicatorsGrid.style.display = 'none';
                if (saldosContainer) saldosContainer.style.display = 'none';
                if (averiasContainer) averiasContainer.style.display = 'none';

                // === MOSTRAR MÓDULO ESPECÍFICO ===
                const moduleId = section + 'Module';
                const moduleEl = document.getElementById(moduleId);
                if (moduleEl) {
                    moduleEl.style.display = 'block';
                    moduleEl.classList.add('active');
                    
                    // Renderizar contenido según el módulo
                    switch(section) {
                        case 'inmuebles':
                            renderPropertyFilters();
                            renderProperties();
                            break;
                        case 'pagos':
                            renderPaymentFilters();
                            renderPaymentSelector();
                            renderPaymentMonths();
                            break;
                        case 'reportes':
                            renderReportes();
                            break;
                        case 'averias':
                            renderAverias();
                            break;
                        case 'configuracion':
                            // No necesita renderizado adicional
                            break;
                        default:
                            console.log(`⚠️ Módulo no reconocido: ${section}`);
                    }
                } else {
                    console.log(`⚠️ No se encontró el módulo: ${moduleId}`);
                }
            }
        });
    });

    console.log('✅ Navegación inicializada correctamente');
})();