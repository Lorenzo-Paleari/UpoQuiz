/** modifica i pulsanti navbar in base a che pagina sei e a che stato di autenticazione */
export function updateNavbar(currentUser, currentPath) {
    const isAuthenticated = currentUser !== null; // Controlla se l'utente è autenticato

    // Nascondi tutti i pulsanti
    ['login-btn', 'register-btn', 'personal-area-btn', 'return-to-quiz-btn', 'logout-btn'].forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) btn.classList.add('hidden');
    });

    // Mostra i pulsanti in base alla pagina e allo stato di autenticazione
    if (!isAuthenticated) {
        switch (currentPath) {
            case '/accedi':
                showButtons(['register-btn']);
                break;
            case '/registrati':
                showButtons(['login-btn']);
                break;
            default:
                showButtons(['login-btn', 'register-btn']);
                break;
        }
    } else {
        switch (currentPath) {
            case '/area-personale':
                showButtons(['return-to-quiz-btn', 'logout-btn']);
                break;
            default:
                showButtons(['personal-area-btn', 'logout-btn']);
                break;
        }
    }
}

/** toglie la classe hidden da tutti i pulsanti scelti */
function showButtons(buttonIds) {
    buttonIds.forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (btn) btn.classList.remove('hidden');
    });
}