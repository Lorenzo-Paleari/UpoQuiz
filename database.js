const mysql = require('mysql2/promise');

/** Configurazione del database */
const dbConfig = {
    host: "localhost",
    user: "root",
    password: "Lc020351",
    database: 'quiz_app_db'
};

/** Crea una nuova connessione al database.
 * @returns {Promise} Connessione al database.
 */
async function createConnection() {
    return await mysql.createConnection(dbConfig);
}

/** Verifica se l'utente ha il ruolo di amministratore.
 * @param {Object} req - Richiesta HTTP.
 * @param {Object} res - Risposta HTTP.
 * @param {Function} next - Funzione per passare alla prossima middleware.
 */
async function isAdmin(req, res, next) {
    try {
        const userId = req.user.id; //prende id
        const connection = await createConnection();
        const [results] = await connection.execute('SELECT admin FROM users WHERE id = ?', [userId]); // cerca utente
        await connection.end(); 

        if (results.length === 0 || results[0].admin !== 1) { //controlla di averlo trovato e che sia admin
            return res.status(403).json({ error: 'Accesso negato: solo gli amministratori possono effettuare questa operazione.' });
        }

        next(); // se è admin va bene e passa al prossimo middleware
    } catch (error) {
        console.error('Errore nella verifica admin:', error); 
        res.status(500).json({ error: 'Errore durante la verifica admin.' });
    }
}

// -------------------- Operazioni Database --------------------

/** Ottiene le domande di una specifica materia con le relative risposte.
 * @param {int} subjectId - ID della materia.
 * @returns lista di oggetti, gli oggetti contengono id, testo domanda e l'array delle risposte di quella domanda
 */
async function getQuestionsForSubject(subjectId) {
    const connection = await createConnection();
    try {
        const [questions] = await connection.execute( 
            'SELECT * FROM questions WHERE subject_id = ? ORDER BY RAND() LIMIT 3', // seleziona 3 domande casuali di una materia
            [subjectId]
        );
        //per ogni domanda prendo le risposte
        // await promise.all: aspetta che tutte le risposte siano ottenute, cioè la promise si risolve solo se tutto l'array di promise si risolve
        const questionsWithAnswers = await Promise.all(questions.map(async (question) => { //per ogni domanda
            const [answers] = await connection.execute(
                'SELECT * FROM answers WHERE question_id = ? ORDER BY RAND()', // prendo le risposte
                [question.id]
            );
            return { ...question, answers }; // e le unisco alla domanda
        }));
        return questionsWithAnswers;
    } catch (error) {
        throw error;
    } finally {
        await connection.end();
    }
}
/** Aggiunge monete a un utente.
 * @param {int} userId 
 * @param {int} amount
 * @returns {Promise<boolean>}
 */
async function addUserCoins(userId, amount) {
    const connection = await createConnection();
    try {
        await connection.execute(
            'UPDATE users SET coins = coins + ? WHERE id = ?',
            [amount, userId]
        );
        return true;
    } catch (error) {
        throw error;
    } finally {
        await connection.end();
    }
}
/** Processa un acquisto per un utente, riducendo il saldo di monete e aggiungendo un oggetto casuale.
 * @param {int} userId
 * @returns {Promise<Object|null>} Oggetto acquistato o null se l'operazione fallisce.
 */
async function processPurchase(userId) {
    const connection = await createConnection();
    try {
        await connection.beginTransaction(); //inizia transaction (per sicurezza non modifico subito il database)

        const [user] = await connection.execute(
            'SELECT coins FROM users WHERE id = ?',
            [userId]
        );

        if (user.length > 0 && user[0].coins >= 50) { // controllo se le ha trovate e se sono almeno 50

            const [shopItems] = await connection.execute('SELECT * FROM shop_items'); // prendo tutti gli oggetti
            const randomItem = shopItems[Math.floor(Math.random() * shopItems.length)]; // Seleziona un oggetto casuale
            await connection.execute('UPDATE users SET coins = coins - 50 WHERE id = ?', [userId]); // rimuovi 50 monete

            // Verifica se l'utente ha già questo oggetto
            const [existingItem] = await connection.execute(
                'SELECT * FROM user_items WHERE user_id = ? AND item_id = ?',
                [userId, randomItem.id]
            );
             // Incrementa la quantità se l'oggetto esiste già
            if (existingItem.length > 0) {
                await connection.execute(
                    'UPDATE user_items SET quantity = quantity + 1 WHERE user_id = ? AND item_id = ?',
                    [userId, randomItem.id]
                );
            } else { // se non in possesso lo aggiunge
                await connection.execute(
                    'INSERT INTO user_items (user_id, item_id, quantity) VALUES (?, ?, 1)',
                    [userId, randomItem.id]
                );
            }
            await connection.commit(); //fine transaction, conferma cambiamenti
            return randomItem; // Restituisci l'oggetto acquistato
        } else {
            await connection.rollback(); //chiude transaction
            return null;
        }
    } catch (error) {
        await connection.rollback(); //annulla transaction
        throw error;
    } finally {
        await connection.end();
    }
}
/** Prende tutti gli oggetti 
 * @returns La lista degli oggetti (id, name, image_url)
 */
async function getShopItems() {
    const connection = await createConnection();
    try {
        const [items] = await connection.execute('SELECT * FROM shop_items');
        return items;
    } catch (error) {
        throw error;
    } finally {
        await connection.end();
    }
}
/** ottenere gli oggetti di un utente specifico
* @param {int} userId
* @returns La lista degli oggetti dell'utente nel formato: ( id, name, image_url, quantity)
*/
async function getUserItems(userId) {
    const connection = await createConnection();
    try {
        // tutte le colonne dell'oggetto, piu la quantita presa da user items. 
        // prendendo da tutti gli oggetti quelli che nella tabella ui sono a nome di "user_id"
        const [items] = await connection.execute(
            `SELECT si.*, ui.quantity 
             FROM shop_items si 
             JOIN user_items ui ON si.id = ui.item_id 
             WHERE ui.user_id = ?`,
            [userId]
        );
        return items;
    } catch (error) {
        throw error;
    } finally {
        await connection.end();
    }
}
/**aggiungi nuova domanda
 * @param {int} subjectId
 * @param {string} questionText
 * @param {Object[]} answers (testo, IsCorrect)
 * @returns {int} L'ID della nuova domanda
*/
async function addQuestionWithAnswers(subjectId, questionText, answers) {
    const connection = await createConnection();
    try {
        await connection.beginTransaction();
        //inserimento domanda
        const [questionResult] = await connection.execute('INSERT INTO questions (subject_id, question) VALUES (?, ?)',[subjectId, questionText]);
        const questionId = questionResult.insertId; //prende l'id della domanda appena inserita e lo usa per inserire le risposte
        //inserimento risposte
        const answerQueries = answers.map(answer => connection.execute( //per ogni risposta esegue la query di inserimento
                'INSERT INTO answers (question_id, answer_text, is_correct) VALUES (?, ?, ?)',
                [questionId, answer.text, answer.isCorrect]));
        await Promise.all(answerQueries); //non va avanti finche non sono inserite tutte le risposte nel database
        await connection.commit();
        return questionId;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        await connection.end();
    }
}

// -------------------- Routes --------------------

/** Crea le routes per il database.
 * @param {Object} app - L'istanza dell'applicazione Express.
 */
function DataBaseRoutes(app) {

    /** Route per ottenere le domande per una materia
     * @param {int} id - ID della materia
     * @returns {Object[]} - Array di oggetti con le domande e le risposte.
     */
    app.get('/api/materia/:id', async (req, res) => {
        try {
            const questionsWithAnswers = await getQuestionsForSubject(req.params.id);
            res.json(questionsWithAnswers); //invio la risposta al client in formato json
        } catch (error) {
            console.error('Error:', error); //stampa un messaggio di errore nella console del server
            res.status(500).json({ error: 'errore del server' }); //invia codice di stato http
        }
    });

    /** Route per aggiungere monete
     * @param {int} userId
     * @param {int} amount
     */
    app.post('/api/coins/add', async (req, res) => {
        const { userId, amount } = req.body; //prende i dati nel body della richiesta
        try {
            await addUserCoins(userId, amount);
            res.json({ success: true });
        } catch (error) {
            console.error('Error:', error);
            res.status(500).json({ error: 'errore del server' });
        }
    });

    /** Route per l'acquisto
     * @param {int} userId
     * @returns {Object} Oggetto acquistato
     */
    app.post('/api/acquisto', async (req, res) => {
        const { userId } = req.body;
        try {
            const purchasedItem = await processPurchase(userId);
            if (purchasedItem) {
                res.json({ success: true, item: purchasedItem });
            } else {
                res.status(400).json({ error: 'Insufficient coins' });
            }
        } catch (error) {
            console.error('Error:', error);
            res.status(500).json({ error: 'errore del server' });
        }
    });

    /** Nuova route per ottenere tutti gli oggetti del negozio
     * @returns La lista degli oggetti (id, name, image_url)
     */
    app.get('/api/shop/items', async (req, res) => {
        try {
            const items = await getShopItems();
            res.json(items);
        } catch (error) {
            console.error('Error:', error);
            res.status(500).json({ error: 'errore del server' });
        }
    });

    /** Nuova route per ottenere gli oggetti di un utente
     * @param {int} userId
     * @returns La lista degli oggetti dell'utente nel formato: ( id, nome, image_url, quantity)
    */
    app.get('/api/user/:userId/items', async (req, res) => {
        try {
            const items = await getUserItems(req.params.userId);
            res.json(items);
        } catch (error) {
            console.error('Error:', error);
            res.status(500).json({ error: 'errore del server' });
        }
    });

    /** Route per ottenere tutte le materie
     * @returns {Object[]} (id, name).
     */
    app.get('/api/subjects', async (req, res) => {
        const connection = await createConnection();
        try {
            const [subjects] = await connection.execute('SELECT * FROM subjects');
            res.json(subjects);
        } catch (error) {
            console.error('Error:', error);
            res.status(500).json({ error: 'errore del server' });
        } finally {
            await connection.end();
        }
    });

    /** Route per aggiungere una nuova domanda
     * prima controlla se l'utente è un amministratore 
     * @returns {Object} 
     */
    app.post('/api/questions/add', isAdmin, async (req, res) => { 
        const { subjectId, questionText, answers } = req.body; // prende dati
        
        try {
            const questionId = await addQuestionWithAnswers(subjectId, questionText, answers); 
            res.json({ //restituisce ok e id della domanda
                success: true, 
                questionId: questionId 
            });
        } catch (error) {
            console.error('Error adding question:', error);
            res.status(500).json({ error: `errore del server` });
        }
    });
}

module.exports = { DataBaseRoutes }; //esporta la funzione DataBaseRoutes