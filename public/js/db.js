// Funzioni per interagire con il backend

/** Prende le domande di una materia
 * @param {int} subjectId 
 * @returns lista di oggetti: (id, testo domanda , l'array delle risposte di quella domanda)
 */
async function readXMateria(subjectId) {
    try {
        const response = await fetch(`/api/materia/${subjectId}`); //manda subjectId come parametro al server per ottenere le domande
        if (!response.ok) {
            throw new Error('Errore risposta server');
        }
        return await response.json();
    } catch (error) {
        console.error('Errore nel fetch:', error);
        throw error;
    }
}
/** Aggiunge monete al saldo di un utente.
 * @param {int} userId
 * @param {int} amount
 */
async function addCoins(userId, amount) {
    try {
        const csrfToken = await getCsrfToken(); //chiedo token

        const response = await fetch('/api/coins/add', { // 'fetch': invia una richiesta HTTP alla rotta '/api/coins/add'.
            method: 'POST', //invio dati
            headers: {
                'Content-Type': 'application/json', //formato json
                'CSRF-Token': csrfToken //protezione CSRF
            },
            body: JSON.stringify({ userId, amount }) //mando a chi darli e quanti
        });
        return response.ok; //se è andato tutto bene resituisce true
    } catch (error) {
        console.error('Error adding coins:', error);
        return false;
    }
}
/** Recupera gli oggetti disponibili 
 * @returns La lista degli oggetti (id, nome, route per immagine)
 */
async function getShopItems() {
    try {
        const response = await fetch('/api/shop/items');
        if (!response.ok) { throw new Error('Errore risposta server');}
        return await response.json();
    } catch (error) {
        console.error('Errore nel fetch degli oggetti:', error);
        throw error;
    }
}
/** Recupera gli oggetti posseduti da un utente.
 * @param {int} userId
 * @returns La lista degli oggetti dell'utente nel formato: ( id, nome, image_url, quantity)
 */
async function getUserItems(userId) {
    try {
        const response = await fetch(`/api/user/${userId}/items`);
        if (!response.ok) {throw new Error('Errore risposta server');}
        return await response.json();
    } catch (error) {
        console.error('Errore nel fetch degli oggetti utente:', error);
        throw error;
    }
}
/** Aggiunge una nuova domanda a una materia specifica.
 * @param {int} subjectId - la materia
 * @param {string} questionText - Il testo della domanda.
 * @param {Array<{text: string, isCorrect: boolean}>} answers - La lista delle risposte e se sono corrette.
 * @returns {int} L'ID della nuova domanda.
 */
async function addNewQuestion(subjectId, questionText, answers) {
    try {
        const csrfToken = await getCsrfToken();

        const response = await fetch('/api/questions/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': csrfToken
            },
            body: JSON.stringify({ //converte oggetto in JSON
                subjectId,
                questionText,
                answers: answers.map(answer => ({ //per ogni elemento di answers "answer" crea un oggetto {text, isCorrect}
                    text: answer.text,
                    isCorrect: answer.isCorrect
                }))
            })
        });

        if (!response.ok) {
            throw new Error('Errore nel salvataggio della domanda');
        }

        return await response.json();
    } catch (error) {
        console.error('Errore nell\'aggiunta della domanda:', error);
        throw error;
    }
}

/** Ottiene il token CSRF dal server.
 * @returns {Promise<string>} Il token CSRF.
 */
async function getCsrfToken() {
    const response = await fetch('/api/csrf-token'); //chiede al server il token
    const data = await response.json(); //prende la risposta
    return data.csrfToken; //ritorna il token
}

export {
    readXMateria,
    addCoins,
    getShopItems,
    getUserItems,
    addNewQuestion,
    getCsrfToken
};