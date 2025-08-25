prima di tutto aprire il terminale nella cartella e digitare npm init, che scaricherà tutti i pacchetti necessari
poi npm start per avviare il sito
poi apri il browser e cerca localhost:3000 e ti aprirà il sito



REQUISITI GENERALI:
    utilizzate: JS, HTML, CSS, NodeJs, Express, async/await, fetch + api
    gestita anche la visualizzazione mobile (navbar ridotta e contenitori scalabili)
    Aggiunto JSDoc e commenti a tutto il codice
    utilizzate le tecnologie viste nel corso (PageJs, Passport, bcrypt)
    tag HTML: nav, div, label, header
    nessun CSS/JS in-line
    modifiche nelle classi gestite con ClassList
    GET/POST usati adeguamente
    diversi tipi di utente (admin, autenticato, guest)
    ha funzionalità aperte anche a chi non è registrato (svolgimento dei quiz)
    solo gli admin possono aggiungere nuove domande
    funzionalità di ricerca e ordinamento (nel catalogo)
    Database: (domande, risposte, materie, oggetti, utenti, ogg.posseduti, domande di sicurezza, sessione)

REQUISITI PERSONALIZZATI:
    adottato grid layout
    manipolato il dom prevalentemente usando 'template literal', nei file:
        dom: le pagine
        Routes: tutto il catalogo, gli oggetti posseduti e i messaggi di errore
        quiz: le risposte, i messaggi di errore e il quiz completato
    usato il middleware csurl per evitare attacchi CSRF
    usato MySQL
    client side routing
    autenticazione con strategia locale


SPIEGAZIONE:

    PER L'UTENTE:
        In questo sito potrà svolgere quiz su diverse materie informatiche.
        Premendo sulla casella di una materia verranno mostrate 3 domande a scelta multipla,
        per ogni risposta corretta le verranno assegnate 10 monete, spendibili nell'area personale in cambio di oggetti esclusivi.
        La barra di navigazione in alto potrà essere usata per accedere, registrarsi e spostarsi fra le varie pagine.
        Nell'area personale potrà vedere il suo conto e gli oggetti ottenuti,
        in fondo troverà un tasto che la porterà al catalogo dove potrà vedere tutti gli oggetti ottenibili (filtrabili e ordinabili).
        Se smarrisce la password non si preoccupi, nella pagina per il login basterà premere su "password dimenticata" per recuperarla.

    PER LO SVILUPPATORE:
        ho commentato tutto il codice per spiegare ogni cosa, come la fa e perchè la fa.
        backend:
            auth.js: Gestisce l'autenticazione degli utenti, registrazione, login, logout e controlli di sicurezza.
            database.js: Gestisce le operazioni del database, come recupero di domande, gestione di monete, oggetti dell'utente...
            server.js: Configura il server Express, imposta le route principali e avvia l'applicazione.
        frontend:
            auth.js: richiede al backend operazioni riguardanti l'autenticazione
            db.js: richiede al backend operazioni riguardanti il database
            quiz.js: Implementa la logica del quiz, mostrando domande, gestendo risposte e calcolando punteggi.
            routes.js: Gestisce la navigazione e le varie pagine dell'applicazione
            dom.js e navbar.js: create per ridurre il codice in routes.js e creare maggiore modularità

Utenti CON CUI LOGGARE:

    Email: admin@gmail.com
    Password: admin
    risposta domanda di sicurezza: Lapo

    Email: prova@gmail.com 
    Password: prova
    risposta domanda di sicurezza: jordan