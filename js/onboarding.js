// =============================================
// GESTIÓN DE ONBOARDING
// =============================================

(function initOnboarding() {
    const onboardingScreen = document.getElementById('onboardingScreen');
    const appContainer = document.getElementById('appContainer');
    const userNameInput = document.getElementById('userNameInput');
    const saveNameBtn = document.getElementById('saveNameBtn');
    const userNameDisplay = document.getElementById('userNameDisplay');

    const savedName = localStorage.getItem('userName');

    if (savedName) {
        onboardingScreen.classList.add('hidden');
        appContainer.classList.add('visible');
        userNameDisplay.textContent = savedName;
        return;
    }

    onboardingScreen.classList.remove('hidden');
    appContainer.classList.remove('visible');
    userNameInput.focus();

    saveNameBtn.addEventListener('click', function() {
        const name = userNameInput.value.trim();
        if (name === '') {
            alert('Por favor, ingresa tu nombre para continuar.');
            userNameInput.focus();
            return;
        }

        localStorage.setItem('userName', name);
        onboardingScreen.classList.add('hidden');
        appContainer.classList.add('visible');
        userNameDisplay.textContent = name;
    });

    userNameInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            saveNameBtn.click();
        }
    });
})();