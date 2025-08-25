import { readXMateria, addCoins } from './db.js';
import { checkAuthStatus } from './auth.js';

let AllQuestions = [];
let QuestionIndex = 0; 
let score = 0;
let User = null;

/** lettura elementi DOM */
const quizContainer = document.getElementById('quiz-container');
const welcome = document.getElementById('Home');
const subjectsContainer = document.getElementById('subjects-container');
const questionContainer = document.getElementById('question');
const answersContainer = document.getElementById('answers');
const resultContainer = document.getElementById('result');
const submitButton = document.getElementById('submit-answer');

/** Avvia il quiz per una materia specifica
 * @param {int} subjectId
 */
async function startQuiz(subjectId) {
    try {
        const authStatus = await checkAuthStatus(); // Controlla se l'utente è autenticato
        if (authStatus.isAuthenticated) { // Se autenticato, salva i dati dell'utente
            User = authStatus.user; 
        }

        AllQuestions = await readXMateria(subjectId); // Ottieni le domande dal server

        if (!AllQuestions || AllQuestions.length === 0) { 
            throw new Error('Nessuna domanda trovata per la materia selezionata.');
        }

        QuestionIndex = 0; 
        score = 0;

        // Nasconde Home e mostra il quiz
        welcome.classList.add('hidden');
        subjectsContainer.classList.add('hidden');
        quizContainer.classList.remove('hidden');
        // Mostra la prima domanda
        showQuestion(); 
    } catch (error) {
        console.error('Error starting quiz:', error);
        alert('Si è verificato un errore durante il caricamento del quiz. Riprova più tardi.');
    }
}

/** Mostra la domanda corrente e le possibili risposte */
function showQuestion() {
    // Controlla se le domande sono finite
    if (QuestionIndex >= AllQuestions.length) {
        endQuiz();
        return;
    }

    const currentQuestion = AllQuestions[QuestionIndex]; // Ottieni la domanda corrente
    questionContainer.textContent = currentQuestion.question; // Mostra il testo della domanda
    answersContainer.innerHTML = ''; // Pulisci le risposte precedenti

    // Crea le risposte
    currentQuestion.answers.forEach((answer) => { // Per ogni risposta
        const answerDiv = document.createElement('div'); // Creo spazio per la singola risposta
        answerDiv.className = 'answer'; // Aggiungi la classe 'answer'
        answerDiv.innerHTML = ` 
            <label>
                <input type="radio" name="answer" value="${answer.id}">
                ${answer.answer_text}
            </label>
        `; 
        answerDiv.addEventListener('click', () => selectAnswer(answerDiv)); //clickata aggiunge la classe 'selected'
        answersContainer.appendChild(answerDiv); 
    });

    //resultContainer.classList.add('hidden'); 
}

/** toglie la classe selcted alle altre e la aggiunge quella selezionata 
 * @param {HTML} selectedAnswerDiv casella risposta selezionata
*/
function selectAnswer(selectedAnswerDiv) {
    //se c'è una risposta selezionata la deseleziona
    document.querySelectorAll('.answer').forEach(answer => {
        answer.classList.remove('selected');
    });
    //aggiunge la classe selected
    selectedAnswerDiv.classList.add('selected'); 

    // questo serve perchè ho notato che se premevo fuori dal nome selezionava la risposta ma non checkava il radio
    const selectedRadio = selectedAnswerDiv.querySelector('input[type="radio"]');
    if (selectedRadio) { selectedRadio.checked = true;}
}

// invio risposta
submitButton.addEventListener('click', async () => {
    const selectedAnswer = document.querySelector('.answer.selected input[type="radio"]'); // prendo risposta selezionata

    //rimuovere messaggi di errori creati in precedenza
    const oldError = quizContainer.querySelector('.error-message');
    if (oldError) oldError.remove();
    //se non ha selezionato nessuna risposta mostra errore
    if (!selectedAnswer) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = "Seleziona una risposta prima di continuare";
        quizContainer.appendChild(errorDiv);        
        return;
    } 

    const currentQuestion = AllQuestions[QuestionIndex];//prende la domanda corrente
    const isCorrect = currentQuestion.answers.find( //cerca nelle risposte (di quella domanda)
        answer => answer.id === parseInt(selectedAnswer.value) //prende il valore della risposta selezionata
    )?.is_correct === 1; // guarda se il suo campo is_correct è 1
    //se lo è incrementa il punteggio
    if (isCorrect) {
        score++;
    }
    // Passa alla prossima domanda  
    QuestionIndex++; 
    showQuestion(); //richiama per mostrare la prossima
});

/** mostra risultato */ 
async function endQuiz() {
    const earnedCoins = score * 10;
    resultContainer.innerHTML = `
        <h2 class="quiz-title">Quiz Completato!</h2>
        <p class="quiz-score">Hai risposto correttamente a ${score} domande su ${AllQuestions.length}</p>
        <p class="quiz-coins">
            Hai guadagnato: <span class="coin-info">
            <i class="fas fa-coins"></i>${earnedCoins} monete!</span>
        </p>
        <button id="return-to-subjects-btn">Torna alle materie</button>
    `;

    quizContainer.classList.add('hidden'); //nasconde domande
    resultContainer.classList.remove('hidden'); //mostra risultato

     //se autenticato aggiungi monete
    const authStatus = await checkAuthStatus();
    if (authStatus.isAuthenticated) {
        try {
            await addCoins(User.id, earnedCoins); //aggiungi monete al database
            //aggiorna le monete nella pagina
            const userCoins = document.getElementById('user-coins');
            if (userCoins) {
                const newTotal = User.coins + earnedCoins;
                userCoins.textContent = newTotal;
                User.coins = newTotal;
            }
        } catch (error) {
            console.error('errore dell\'assegnazione delle monete', error);
            alert('Errore durante l\'assegnazione delle monete.');
        }
    }

    // event listener per tornare alla home alla fine del quiz
    document.getElementById('return-to-subjects-btn').addEventListener('click', () => {
        resultContainer.classList.add('hidden');
        welcome.classList.remove('hidden');
        subjectsContainer.classList.remove('hidden');
    });
}

export { startQuiz };