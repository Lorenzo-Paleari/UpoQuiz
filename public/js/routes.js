import { startQuiz } from './quiz.js'; 
import { login, register, logout, checkAuthStatus } from './auth.js';
import { getShopItems, getUserItems, addNewQuestion, getCsrfToken } from './db.js';
import { updateNavbar } from './navbar.js';
import { ShowLoginForm, ShowRegisterForm, ShowPersonalArea, ShowCatalog, clearPage } from './dom.js';

// Stato iniziale
let currentUser = null;
let currentPath = '/';

/* --------- Event listeners della navbar per reindirizzare si vari URL ----------- */
document.getElementById('personal-area-btn')?.addEventListener('click', () => page('/area-personale'));
document.getElementById('return-to-quiz-btn')?.addEventListener('click', () => page('/'));
document.getElementById('login-btn')?.addEventListener('click', () => page('/accedi'));
document.getElementById('register-btn')?.addEventListener('click', () => page('/registrati'));

/* -------- funzioni per ogni route -------- */
page('/', homePage);
page('/area-personale', personalAreaPage);
page('/accedi', loginPage);
page('/registrati', registerPage);
page('/catalogo', catalogPage);
page('*', () => page.redirect('/'));

// Inizializzazione dell'applicazione
async function initApp() {
    try {
        //prende l'utente se loggato
        const authStatus = await checkAuthStatus(); 
        if (authStatus.isAuthenticated) { 
            currentUser = authStatus.user; 
        }
        updateNavbar(currentUser, currentPath); //aggiorna la navbar
        page(); // Avvia il routing
    } catch (error) {
        console.error('Error initializing app:', error);
    }
}
// Avvia l'applicazione quando il DOM è caricato
document.addEventListener('DOMContentLoaded', initApp);

/* PAGINE */
/** Funzione per la pagina principale */
async function homePage() {
    hideAllContainers();
    currentPath = '/'; //per la navbar
    home.classList.remove('hidden');
    subjectsContainer.classList.remove('hidden');
    updateNavbar(currentUser, currentPath);
    updateAdminButton(); 
}
/** Funzione per la pagina dell'area personale */
async function personalAreaPage() {
    //se non ho fatto l'accesso ridireziona ad accedi
    if (!currentUser) {
        page.redirect('/accedi');
        return;
    }
    //salva currentUser
    const authStatus = await checkAuthStatus();
    if (authStatus.isAuthenticated) {
        currentUser = authStatus.user;
    }
    hideAllContainers();
    currentPath = '/area-personale';
    ShowPersonalArea();
    updateNavbar(currentUser, currentPath);
    const personalAreaContent = document.getElementById('personal-area-content');
    //pulsante per andare al catalogo
    document.getElementById('catalog-btn')?.addEventListener('click', () => page('/catalogo'));

    const userName = document.getElementById('user-name');
    const userCoins = document.getElementById('user-coins');
    const userItems = document.getElementById('user-items');
    const shopButton = document.getElementById('shop-button');
    const messageContainer = document.getElementById('message-container');
    //mostro nome e monete dell'utente
    if (userName) userName.textContent = currentUser.name;
    if (userCoins) userCoins.textContent = currentUser.coins;
    // Configurazione del bottone shop
    if (shopButton) {
        shopButton.onclick = async () => { //premuto il bottone
            if (currentUser.coins >= 50) { //se ha piu di 50 monete
                try {
                    const response = await fetch('/api/acquisto', { //manda richiesta di acquisto
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'CSRF-Token': await getCsrfToken()
                        },
                        body: JSON.stringify({ userId: currentUser.id })
                    });
                    //aspetta una risposta
                    const result = await response.json();
                    
                    if (response.ok) { //se positiva
                        // Aggiorna i coin dell'utente salvati in locale
                        currentUser.coins -= 50;
                        if (userCoins) userCoins.textContent = currentUser.coins
                        // Ricarica gli oggetti dell'utente
                        const userOwnedItems = await getUserItems(currentUser.id); //richiedo
                        updateItemsDisplay(userItems, userOwnedItems); //inserisco in userItemS
                        // Mostra un messaggio di successo
                        //rimuovo messaggio precedente
                        const oldError = messageContainer.querySelector('.buyed-message');
                        if (oldError) oldError.remove();
                        //creo il nuovo messaggio
                        const errorDiv = document.createElement('div');
                        errorDiv.className = 'buyed-message';
                        errorDiv.textContent = `Hai acquistato: ${result.item.name}`;
                        messageContainer.appendChild(errorDiv);                      
                    } else {
                        alert(result.error || 'Impossibile acquistare l\'oggetto');
                    }
                } catch (error) {
                    console.error('Errore nell\'acquisto:', error);
                    alert('Si è verificato un errore durante l\'acquisto');
                }
            } else {
                // rimuovo vecchio messaggio errore
                const oldError = userCoins.querySelector('.error-message');
                if (oldError) oldError.remove();
                //creo nuovo messaggio errore
                const errorDiv = document.createElement('div');
                errorDiv.className = 'error-message';
                errorDiv.textContent = "Non hai abbastanza monete";
                userCoins.appendChild(errorDiv);        
                return;
            }
        };
    }

    try {
        // Carica gli oggetti dell'utente
        const userOwnedItems = await getUserItems(currentUser.id);
        updateItemsDisplay(userItems, userOwnedItems);

    } catch (error) {
        console.error('Errore nel caricamento degli oggetti:', error);
        if (userItems) {
            userItems.innerHTML = '<p class="error">Errore nel caricamento degli oggetti</p>';
        }
    }
}
/** Funzione per visualizzare la pagina del catalogo */
async function catalogPage() {
    if (!currentUser) { //se non è loggato ritorna alla pagina di login
        page.redirect('/accedi');
        return;
    }
    hideAllContainers();
    currentPath = '/catalog';
    ShowCatalog();
    const catalogContainer = document.getElementById('catalog-container'); //prende contenitore catalogo appena creato
    updateNavbar(currentUser, currentPath);

    try {
        // prendi oggetti del negozio e dell'utente
        const [shopItems, userItems] = await Promise.all([
            getShopItems(),
            getUserItems(currentUser.id)
        ]);

        // Creare una mappa
        const userItemsMap = new Map();
        //per ogni oggetto dell'utente ci aggiunge la quantità
        userItems.forEach(item => {
            userItemsMap.set(item.id, item.quantity);
        });

        // combino, aggiungendo a tutti gli oggetti la loro quantità
        const catalogItems = shopItems.map(item => { //per ogni oggetto del negozio
            const userQuantity = userItemsMap.get(item.id) || 0; //se nella map precedente non c'è l'oggetto mette 0
            return { //ritorna un oggetto con le stesse proprietà di item + la quantità
                ...item,
                quantity: userQuantity 
            };
        });

        const searchBar = catalogContainer.querySelector('.search-bar');
        const sortSelect = catalogContainer.querySelector('.sort-select');
        const catalogGrid = catalogContainer.querySelector('.catalog-grid');

        /** Mostro oggetti catalogo (filtrati e ordinati) */
        function updateDisplay() {
            // Ottieni i valori di ricerca e ordinamento
            const searchTerm = searchBar.value.toLowerCase(); 
            const sortValue = sortSelect.value;
            // Filtra gli oggetti
            let filteredItems = catalogItems.filter(item =>
                item.name.toLowerCase().includes(searchTerm)
            );

            // ordino gli oggetti
            filteredItems.sort((a, b) => { //ordina confrontando tutti gli elementi 2 alla volta ( "a" e "b")
                switch (sortValue) {
                    case 'name-asc':
                        return a.name.localeCompare(b.name); // 1 se c'è prima B 
                    case 'name-desc':
                        return b.name.localeCompare(a.name); // 1 se c'è prima A
                    case 'quantity-desc':
                        return b.quantity - a.quantity; // positivo se B è maggiore (mette prima B)
                    case 'quantity-asc':
                        return a.quantity - b.quantity; // positivo se A è maggiore (mette prima A)
                    default:
                        return 0;
                }
            });

            // Aggiorno html catalogo
            catalogGrid.innerHTML = filteredItems.length ?
                //se ci sono oggetti
                //per ogni elemento di filteredItems crea un div con l'immagine, nome e quantità
                filteredItems.map(item => ` 
                    <div class="catalog-item">
                        <img src="${item.image_url}" alt="${item.name}">
                        <h3 class="catalog-item-name">${item.name}</h3>
                        <p class="catalog-item-quantity">Posseduti: ${item.quantity}</p>
                    </div>
                `).join('') : //unisce tutti gli elementi creati da map in un unico html
                //se non ci sono oggetti
                '<p class="no-results">Nessun oggetto trovato</p>';
        }

        // quando cambio input o selezione aggiorno oggetti visualizzati
        searchBar.addEventListener('input', updateDisplay);
        sortSelect.addEventListener('change', updateDisplay);

        // mostra gli oggetti
        updateDisplay(); 

    } catch (error) {
        console.error('Error loading catalog:', error);
        catalogContainer.innerHTML = '<p class="error">Error loading catalog</p>';
    }
}
/** Mostra oggetti dell'utente */
function updateItemsDisplay(container, items) { //container = userItems 
    if (!container) return; //se non c'è il contenitore
    
    container.innerHTML = ''; //svuota il contenitore
    
    if (items.length === 0) { //se non ci sono oggetti
        container.innerHTML = '<p class="no-items">Non hai ancora sbloccato nessun oggetto</p>';
        return;
    }

    items.forEach(item => { //per ogni oggetto
        const itemElement = document.createElement('div'); //crea un div
        itemElement.className = 'item'; //aggiungi classe
        itemElement.setAttribute('title', `Quantità: ${item.quantity}`); //aggiungi quando passo sopra dice la quantità
        //aggiungi immagine e nome 
        itemElement.innerHTML = `
            <img src="${item.image_url}" alt="${item.name}" class="item-image">
            <p class="item-name">${item.name}</p>
        `;
        
        container.appendChild(itemElement); //aggiungi al contenitore
    });

    selectAvatar(items); //aggiorno avatar

}

//--------------------------------- Login e registrazione ---------------------------------//
/** Funzione per la pagina di login */
function loginPage() {
     //se è gia loggato ritorna alla home
    if (currentUser) {
        page.redirect('/');
        return;
    }
    hideAllContainers();
    currentPath = '/accedi';
    ShowLoginForm(); 
    updateNavbar(currentUser, currentPath); 
    const loginForm = document.getElementById('login-form');
    // inseriti i dati e premuto il tasto
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        try {
            // Prendi i valori inseriti
            const email = loginForm.querySelector('input[type="email"]').value;
            const password = loginForm.querySelector('input[type="password"]').value;
            // Rimuovi eventuali messaggi di errore precedenti
            const oldError = loginForm.querySelector('.error-message');
            if (oldError) oldError.remove();
            // Effettua il login
            const result = await login(email, password);
            if (result.success) {
                currentUser = result.user;
                page.redirect('/');
                updateNavbar(currentUser, currentPath);
            }
        } catch (error) {
            // Crea e mostra il messaggio di errore
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = error.message;
            loginForm.appendChild(errorDiv);
        }
    });

    /* -------------- reset Password --------------- */
    // se clicki su password dimenticata
    document.getElementById('forgot-password-link')?.addEventListener('click', (e) => {
        e.preventDefault();
        // Mostra il form per il reset della password
        const resetPasswordModal = document.getElementById('reset-password-modal');
        if (resetPasswordModal) {
            resetPasswordModal.classList.remove('hidden');
        }
    });

    // Chiudi modal quando si clicca sulla "X"
    document.getElementById('x')?.addEventListener('click', () => {
        const resetPasswordModal = document.getElementById('reset-password-modal');
        if (resetPasswordModal) {
            resetPasswordModal.classList.add('hidden');
            document.querySelector(' #reset-email-container').classList.remove('hidden');
            document.getElementById("security-question-container").classList.add("hidden");
        }
    });

    // submit cambio password
    document.getElementById("reset-password-form").addEventListener("submit", async function (e) {
            e.preventDefault();
            const resetform = document.getElementById("reset-password-form");
            const email = document.getElementById("reset-email").value; //prendi l'email inserita
            // Rimuovi eventuali messaggi di errore precedenti
            const oldError = resetform.querySelector('.error-message');
            if (oldError) oldError.remove();
            try {
                const response = await fetch("/check-security-question", {  //prendo domanda di sicurezza
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        'Csrf-Token': await getCsrfToken()
                    },
                    body: JSON.stringify({ email })
                });
                const result = await response.json();

                if (response.ok) {
                    document.querySelector(' #reset-email-container').classList.add('hidden');
                    // Mostro secondo modal con la domanda di sicurezza
                    document.getElementById("security-question-container").classList.remove("hidden");
                    document.getElementById("security-question-text").textContent = result.question;
                    const changePasswordButton = document.querySelector('#reset-password-form2 button');

                    // submit risposta e nuova password
                    changePasswordButton.addEventListener('click', async function(event) {
                        event.preventDefault(); 
                        // Recupera i valori inseriti
                        const securityAnswer = document.querySelector('#security-answerr').value;
                        const newPassword = document.querySelector('#new-password').value;
                        //controlla se parola corrisponde e cambia password
                        try{
                            const response = await fetch("/check-answer", {
                                method: "POST",
                                headers: {
                                    "Content-Type": "application/json",
                                    'Csrf-Token': await getCsrfToken()
                                },
                                body: JSON.stringify({ email, securityAnswer, newPassword })
                            });
                            const result = await response.json();
                            if (response.ok) {
                                alert("Password cambiata con successo.");
                                document.getElementById("reset-password-modal").classList.add("hidden");
                                location.reload(); //ricarica la pagina
                            } else {
                                const errorDiv = document.createElement('div');
                                errorDiv.className = 'error-message';
                                errorDiv.textContent = result.message;
                                resetform.appendChild(errorDiv);
                            }

                        } catch (error) {
                            alert("Errore durante la verifica della password.");
                        }
                    });

                } else {
                    const errorDiv = document.createElement('div');
                    errorDiv.className = 'error-message';
                    errorDiv.textContent = result.message;
                    resetform.appendChild(errorDiv);
                }
            } catch (error) {
                alert("Errore durante la verifica dell'email.");
            }
        });
}
/** Pagina di registrazione */
function registerPage() {
    if (currentUser) {
        page.redirect('/');
        return;
    }
    hideAllContainers();
    currentPath = '/registrati';
    ShowRegisterForm();
    updateNavbar(currentUser, currentPath);
    const registerForm = document.getElementById('register-form');
    //premuto il tasto per confermare la registrazione
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            //prende i valori inseriti
            const name = registerForm.querySelector('input[name="name"]').value;
            const email = registerForm.querySelector('input[type="email"]').value;
            const password = registerForm.querySelector('input[type="password"]').value;
            const question = registerForm.querySelector('select[name="security-question"]').value;
            const answer = registerForm.querySelector('input[name="security-answer"]').value;
            //registra l'utente
            const result = await register(name, email, password, question, answer);
            // auto login e ritorno alla home
            if (result.success) {
                const loginResult = await login(email, password);
                if (loginResult.success) {
                    currentUser = loginResult.user;
                    page.redirect('/');
                    updateNavbar(currentUser, currentPath);
                }
            }
        } catch (error) {
            alert(error.message);
        }
    }); 
}
// Gestore del logout
document.getElementById('logout-btn')?.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
        await logout();
        currentUser = null;
        page.redirect('/');
        updateNavbar(currentUser, currentPath);
    } catch (error) {
        alert(error.message);
    }
});

/* --------------------- Aggiungere nuova domanda ------------------------------*/

/** rendere visibile il pulsante di aggiunta domanda se sei admin */
function updateAdminButton() {
    const adminButton = document.getElementById('add-question-btn');
    if (adminButton) {
        if (currentUser && currentUser.admin) {
            adminButton.classList.remove('hidden');
        } else {
            adminButton.classList.add('hidden');
        }
    }
}

const addQuestionButton = document.getElementById('add-question-btn');
const questionModalOverlay = document.getElementById('question-modal-overlay');
const addQuestionModal = document.getElementById('add-question-modal');
const closeModalButton = document.querySelector('.close-modal');
const newQuestionForm = document.getElementById('new-question-form');
const home = document.getElementById('Home');
const subjectsContainer = document.getElementById('subjects-container');

/** Funzione per nascondere tutti i contenitori */
function hideAllContainers() {
    [document.getElementById('question-modal-overlay'), home, document.getElementById('quiz-container'), document.getElementById('result')].forEach(container => {
        if (container) container.classList.add('hidden');
    });
    clearPage();
}

// -------------- Aggiunta domanda ---------------- //

//clickato sul bottone mostra il form per aggiungere una domanda
addQuestionButton?.addEventListener('click', () => {
    if (currentUser && currentUser.admin) {
        questionModalOverlay.classList.remove('hidden');
    }
});

// Chiudi form se premo sulla X
closeModalButton?.addEventListener('click', () => {
    questionModalOverlay.classList.add('hidden');
    newQuestionForm.reset(); //cancella campi di input
});

// chiudi se premo fuori dal form
questionModalOverlay?.addEventListener('click', (event) => {
    if (event.target === questionModalOverlay) {
        questionModalOverlay.classList.add('hidden');
        newQuestionForm.reset();
    }
});

// submit del form aggiunta domanda
newQuestionForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // prendo materia selezionata e testo domanda
    const subjectId = document.getElementById('subject-select').value;
    const questionText = document.getElementById('question-text').value;
    //prendo risposte
    const answers = [];
    for (let i = 1; i <= 4; i++) {
        const answerText = document.getElementById(`answer-${i}`).value; //testo
        const isCorrect = document.getElementById(`correct-${i}`).checked; //se è corretta
        // aggiungo alla lista
        answers.push({ 
            text: answerText,
            isCorrect: isCorrect
        });
    }
    
    // assicurati che compili tutto
    if (!subjectId || !questionText || answers.some(a => !a.text)) {
        alert('Per favore, compila tutti i campi.');
        return;
    }
    
    // assicurarsi che abbia selezionato una risposta come corretta
    const correctAnswers = answers.filter(a => a.isCorrect);
    if (correctAnswers.length !== 1) {
        alert('Deve essere selezionata una risposta corretta.');
        return;
    }
    
    try {
        const result = await addNewQuestion(subjectId, questionText, answers); //aggiungi domanda al DB
        alert('Domanda aggiunta con successo!'); 
        questionModalOverlay.classList.add('hidden'); //chiudi form
        newQuestionForm.reset();  //cancella campi
    } catch (error) {
        console.error('Errore nell\'aggiunta della domanda:', error);
        alert('Si è verificato un errore durante l\'aggiunta della domanda.');
    }
});

// event listener per iniziare i quiz
document.addEventListener('DOMContentLoaded', async () => { //caricato il dom
    const subjects = subjectsContainer.querySelectorAll('.subject'); //prendo tutti i contenitori delle materie
    subjects.forEach((subject, index) => { //per ognuno aggiungo un event listener che fa partire il quiz
        subject.addEventListener('click', async () => {
            startQuiz(index + 1); //+1 perchè gli id partono da 1 nel database
        });
    });
});

/* ------------------------ Avatar --------------------------------- */

// Cambia l'immagine del profilo toccandola
/*
const fotoProfili = [
    "/immagini/FotoProfilo1.png",
    "/immagini/FotoProfilo2.png",
    "/immagini/FotoProfilo3.png",
    "/immagini/FotoProfilo4.png",
    "/immagini/FotoProfilo5.png",
  ];
  let currentIndex = 0;
  const avatarImg = document.getElementById("avatar");
  document.getElementById("avatar").addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % fotoProfili.length;
    avatarImg.src = fotoProfili[currentIndex];
  });
*/

/** seleziona l'avatar in base agli oggetti posseduti dall'utente
 * @param {Array} userOwnedItems - Oggetti posseduti dall'utente
 */
function selectAvatar(userOwnedItems) {
    try {
        const itemCount = userOwnedItems.reduce((total, item) => total + item.quantity, 0);
        const avatarImg = document.getElementById("avatar");
        
        if (itemCount === 0) {
            avatarImg.src = "/immagini/FotoProfilo1.png";
        } else if (itemCount <= 3) {
            avatarImg.src = "/immagini/FotoProfilo2.png";
        } else if (itemCount <= 6) {
            avatarImg.src = "/immagini/FotoProfilo3.png";
        } else if (itemCount <= 9) {
            avatarImg.src = "/immagini/FotoProfilo4.png";
        } else {
            avatarImg.src = "/immagini/FotoProfilo5.png";
        }
    } catch (error) {
        console.error('Errore nell\'aggiornamento dell\'avatar:', error);
    }
}

export { currentUser };