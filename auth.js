const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

const dbConfig = {
    host: "localhost",
    user: "root",
    password: "Lc020351",
    database: 'quiz_app_db'
};

const sessionStore = new MySQLStore(dbConfig); //libreria per salvare la sessione nel database MySQL

/**  Configurazione dell'autenticazione
 * @param {Object} app - L'istanza dell'applicazione Express.
 */
function configureAuth(app) {
    // Middleware per la sessione
    app.use(session({
        key: 'segreto', 
        secret: bcrypt.hashSync("segreto", 10),
        store: sessionStore, // Salva la sessione nel database
        resave: false, // Evita di salvare sessioni non modificate
        saveUninitialized: false, // Evita di salvare sessioni vuote
        cookie: {
            maxAge: 1000 * 60 * 60 * 24, // 1 giorno
            httpOnly: true, // Protegge i cookie dall'accesso tramite JavaScript
            sameSite: 'strict' // Protegge i cookie da attacchi CSRF
        }
    }));

    app.use(passport.initialize()); // Inizializza Passport
    app.use(passport.session()); // Usa Passport per la sessione

    passport.use(new LocalStrategy({ 
        usernameField: 'email', 
        passwordField: 'password' 
    }, async (email, password, done) => { // Funzione di verifica utente
        try {
            const connection = await mysql.createConnection(dbConfig); 
            const [users] = await connection.execute( // seleziona l'utente
                'SELECT * FROM users WHERE email = ?', 
                [email]
            );
            await connection.end(); 

            if (!users.length) {
                return done(null, false, { message: 'Email non trovata.' });
            }

            const user = users[0]; // Utente trovato, metto in user
            const isValid = await bcrypt.compare(password, user.password); // Confronto password

            if (!isValid) {
                return done(null, false, { message: 'Password non corretta.' });
            }

            return done(null, user); // Utente autenticato
        } catch (error) {
            return done(error); 
        }
        // parametri done: (errore, utente, info)
    }));

    passport.serializeUser((user, done) => {
        done(null, user.id); // Salva l'ID dell'utente nella sessione
    });

    // avendo la sessione recupera l'utente
    passport.deserializeUser(async (id, done) => { 
        try {
            const connection = await mysql.createConnection(dbConfig);
            const [users] = await connection.execute(
                'SELECT id, name, email, coins, admin FROM users WHERE id = ?',
                [id]
            );
            await connection.end();

            if (!users.length) {
                return done(null, false);
            }

            done(null, users[0]);
        } catch (error) {
            done(error);
        }
    });
}

/** crea le routes
 * @param {Object} app - L'istanza dell'applicazione Express.
 */
function setupAuthRoutes(app) {
    // per la registrazione
    app.post('/api/register', async (req, res) => {
        try {
            const { name, email, password, question, answer} = req.body;

            const hashedPassword = await bcrypt.hash(password, 10); // hash della password
            const hashedAnswer = await bcrypt.hash(answer, 10); // hash della risposta

            const connection = await mysql.createConnection(dbConfig); // connessione al database
            
            // controllare se l'email è già registrata
            const [existingUsers] = await connection.execute('SELECT id FROM users WHERE email = ?',[email]);
            if (existingUsers.length > 0) {
                await connection.end();
                return res.status(400).json({ error: 'Email già registrata.' });
            }

            // inserimento dell'utente nel database
            await connection.execute(
                'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
                [name, email, hashedPassword]
            );
            // Inserimento della domanda di sicurezza
            await connection.execute(
            'INSERT INTO security_answers (userEmail, question, answer) VALUES (?, ?, ?)',
            [email, question, hashedAnswer]
            );
            
            await connection.end();
            res.json({ success: true });
        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({ error: 'Errore durante la registrazione.' });
        }
    });

    // per il login
    app.post('/api/login', (req, res, next) => {
        passport.authenticate('local', (err, user, info) => { // middleware di passport che specifica l'uso di strategia locale, controlla email e password e passa alla funzione...
            // genera user che contiene le informazione dell'utente o false se non lo trova
            if (err) {   return res.status(500).json({ error: 'Errore durante il login.' });} //per controllare errori
            if (!user) { return res.status(401).json({ error: info.message });}
            req.logIn(user, (err) => { // funzione di passport per creare la sessione
                if (err) {
                    return res.status(500).json({ error: 'Errore durante il login.' });
                }
                return res.json({ //e restituire i dati dell'utente
                    success: true, 
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        coins: user.coins,
                        admin: user.admin
                    }
                });
            });
        })(req, res, next);
    });
    

    // Logout
    app.post('/api/logout', (req, res) => {
        req.logout((err) => { // funzione di passport per fare il logout
            if (err) {
                return res.status(500).json({ error: 'Errore durante il logout.' });
            }
            res.json({ success: true });
        });
    });

    // prendi domanda di sicurezza per recupero password
    app.post("/check-security-question", async (req, res) => {
        const { email } = req.body;
        
        try {
            const db = await mysql.createConnection(dbConfig);

            const query = `SELECT question FROM security_answers WHERE userEmail = ?`;
            const [rows] = await db.execute(query, [email]);
    
            if (rows.length > 0) {
                return res.json({ success: true, question: rows[0].question });
            } else {
                return res.status(404).json({ success: false, message: "Email non trovata." });
            }
        } catch (error) {
            return res.status(500).json({ success: false, message: "Errore del server." });
        }
    });

    // controllo parola per recupero password
    app.post("/check-answer", async (req, res) => {
        const { email, securityAnswer, newPassword } = req.body;
        try {
            const db = await mysql.createConnection(dbConfig);

            const query = `SELECT answer FROM security_answers WHERE userEmail = ?`;
            const [rows] = await db.execute(query, [email]);

            if (rows.length > 0) {
                const storedAnswer = rows[0].answer;
                //se è la parola giusta cambio la password
                if (await bcrypt.compare(securityAnswer, storedAnswer)) { 
                    const hashedPassword = await bcrypt.hash(newPassword, 10);
                    const updateQuery = `UPDATE users SET password = ? WHERE email = ?`;
                    await db.execute(updateQuery, [hashedPassword, email]);
                    return res.json({ success: true });
                } else {
                    return res.status(401).json({ success: false, message: "Risposta non corretta." });
                }
            } else {
                return res.status(404).json({ success: false, message: "Email non trovata." });
            }
        } catch (error) {
            return res.status(500).json({ success: false, message: "Errore del server." });
        }
    });

    // controlla se autenticato e restituisce i dati dell'utente
    app.get('/api/auth-status', (req, res) => {
        if (req.isAuthenticated()) { // funzione di passport per controllare se l'utente è autenticato
            res.json({
                isAuthenticated: true,
                user: {
                    id: req.user.id,
                    name: req.user.name,
                    email: req.user.email,
                    coins: req.user.coins,
                    admin: req.user.admin
                }
            });
        } else {
            res.json({ isAuthenticated: false });
        }
    });
}

module.exports = { configureAuth, setupAuthRoutes };
