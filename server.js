"use strict";

const express = require('express');
const path = require('path'); //manipolare percorsi
const { DataBaseRoutes } = require('./database.js');
const { configureAuth, setupAuthRoutes } = require('./auth.js');
const port = 3000;
const app = express();

app.use(express.static('public')); // specifica che i file della directory public sono accessibili da tutti
app.use(express.json()); // Middleware per il parsing del corpo della richiesta

const csrf = require('csurf'); 
const cookieParser = require('cookie-parser');
app.use(cookieParser()); // Middleware che consente di leggere i cookie
app.use(csrf({ cookie: true })); // CSRF usa i cookie per salvare il token
app.get('/api/csrf-token', (req, res) => {
    res.json({ csrfToken: req.csrfToken() }); // Genera e invia il token CSRF al client
});

//configura e inizializza l'autenticazione
configureAuth(app);
setupAuthRoutes(app);
//aggiungo routes del database
DataBaseRoutes(app);
//sigle page, qualsiasi richiesta di porta alla stessa pagina
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html')); 
});

app.listen(port, () => { console.log(`Server attivo sulla porta: ${port}`); });