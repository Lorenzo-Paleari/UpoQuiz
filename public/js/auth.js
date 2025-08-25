import {getCsrfToken} from './db.js';

/** richiesta di login al server
 * @param {string} email 
 * @param {string} password
 * @returns {Promise<Object>} - esito + i dati dell'utente (success , user: { id, name, email, coins, admin }) 
 */
export async function login(email, password) {
    try {
        const response = await fetch('/api/login', { //richiesta al server
            method: 'POST', //invia dati al server
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': await getCsrfToken()
            }, //tipo di dati inviati
            body: JSON.stringify({ email, password }) //dati inviati in formato JSON 
        });
        const data = await response.json(); // salva la risposta del server
        if (!response.ok) {throw new Error(data.error);}
        return data;
    } catch (error) {
        throw error;
    }
}

/** richiesta di registrazione al server
 * @param {string} name
 * @param {string} email
 * @param {string} password
 * @param {string} question
 * @param {string} answer 
 * @returns {Promise<Object>} - esito 
 */
export async function register(name, email, password, question, answer) {
    try {

        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'CSRF-Token': await getCsrfToken()
            },
            body: JSON.stringify({ name, email, password , question, answer }),
        });
        const data = await response.json();
        if (!response.ok) {throw new Error(data.error || 'Errore durante la registrazione');}
        return data;
    } catch (error) {
        throw error;
    }
}

/** chiede al server di fare il logout
 * @returns {Promise<Object>} - esito
 */
export async function logout() {
    try {
        const response = await fetch('/api/logout', { method: 'POST',headers: { 'CSRF-Token': await getCsrfToken() } });
        const data = await response.json();
        if (!response.ok) {throw new Error(data.error || 'Errore durante il logout');}
        return data;
    } catch (error) {
        throw error;
    }
}

/** controlla se l'utente è loggato
 * @returns {Promise<Object>} - esito + i dati dell'utente (success , user: { id, name, email, coins, admin }) 
 */
export async function checkAuthStatus() {
    try {
        const response = await fetch('/api/auth-status');
        return await response.json(); //aspetta e restituisce la risposta
    } catch (error) {
        console.error('errore nell\'autenticazione', error);
        return { isAuthenticated: false };
    }
}