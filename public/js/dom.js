export function ShowLoginForm() {

    const Login = document.createElement('div');
    Login.innerHTML = `
    <form id="login-form">
        <h2>Accedi</h2>
        <input type="email" id="login-email" name="email" required placeholder="Email">
        <input type="password" id="login-password" name="password" required placeholder="Password">
        <button type="submit">Accedi</button>

        <div class="forgot-password-link">
            <a href="#" id="forgot-password-link">Password dimenticata?</a>
        </div>
    </form>


    <div id="reset-password-modal" class="hidden">
        <div class="modal-content">
            <span id="x" class="close-modal">&times;</span>
            <h2>Recupera Password</h2>
            <form id="reset-password-form">
                <div id="reset-email-container" class="form-group">
                    <input type="email" id="reset-email" name ="reset-email" required placeholder="Email">
                    <button type="submit">Recupera Password</button>
                </div>
            </form>
                <div id="security-question-container" class="form-group hidden">
                    <p id="security-question-text"></p>
                    <form id="reset-password-form2">
                        <input type="text" id="security-answerr" name="security-answerr"  required placeholder="Risposta">
                        <input type="password" id="new-password" name="new-password" required  placeholder="Nuova password">
                        <button type="submit">Cambia Password</button>
                    </form>
                </div>
        </div>
    </div>
    `;
    document.body.appendChild(Login);
}

export function ShowRegisterForm() {
    const Register = document.createElement('div');
    Register.innerHTML = `
     <form id="register-form">
        <h2>Registrati</h2>
        <input type="text" id="register-name" name="name" required placeholder="Nome">
        <input type="email" id="register-email" name="email" required placeholder="Email">
        <input type="password" id="register-password" name="password" required placeholder="Password">
            <label for="security-question">Domanda di sicurezza</label>
            <select id="security-question" name="security-question" required>
                <option value="" disabled selected>Seleziona una domanda</option>
                <option value="Qual è il nome del tuo primo animale domestico?">Qual è il nome del tuo primo animale domestico?</option>
                <option value="Qualè il nome della tua scuola superiore?">Qual è il nome della tua scuola superiore?</option>
                <option value="Come si chiamava il tuo migliore amico d'infanzia?">Come si chiamava il tuo migliore amico d'infanzia?</option>
                <option value="In quale città sono nati i tuoi genitori?">In quale città sono nati i tuoi genitori?</option>
                <option value="Qualè il tuo film preferito dell'infanzia?">Qual è il tuo film preferito dell'infanzia?</option>          
            </select>
            <input type="text" id="security-answer" name="security-answer" required placeholder="Risposta alla domanda di sicurezza">
        <button type="submit">Registrati</button>
    </form>
    `;
    document.body.appendChild(Register);
}

export function ShowPersonalArea() {
    const PersonalArea = document.createElement('div');
    PersonalArea.innerHTML = `
    <div id="personal-area-content">
        <h2>Area Personale</h2>
        <div class="user-info">
            <img id="avatar" src="/immagini/FotoProfilo1.png" class="user-avatar">
            <div>
                <h3 id="user-name"></h3>
                <div class="coin-info">
                    <i class="fas fa-coins"></i>
                    <span id="user-coins"></span>
                </div>
            </div>
        </div>
        <button id="shop-button" class="shop-button" aria-label="Acquista oggetto">
            <i class="fas fa-shopping-cart"></i>
            Acquista un oggetto
            <span class="coin-info">
              (<i class="fas fa-coins"></i>
              50)
            </span>
        </button>
        <div id="message-container"></div>
        <h3 id="user-items-title">I tuoi oggetti:</h3>
        <div id="user-items" class="grid-items"></div>
        <button id="catalog-btn" class="catalog-button">
            <i class="fas fa-book"></i>
            Catalogo
        </button>
    </div>
    `;
    document.body.appendChild(PersonalArea);
}

export function ShowCatalog() {
    const Catalog = document.createElement('div');
    Catalog.innerHTML = `
    <div id="catalog-container">
        <div class="catalog-header">
            <h2>Catalogo</h2>
            <div class="search-sort-container">
                <input type="text" class="search-bar" placeholder="cerca oggetto...">
                <select class="sort-select">
                    <option value="name-asc">Nome (A-Z)</option>
                    <option value="name-desc">Nome (Z-A)</option>
                    <option value="quantity-desc">Quantita (Decrescente)</option>
                    <option value="quantity-asc">Quantita (Crescente)</option>
                </select>
            </div>
        </div>
        <div class="catalog-grid"></div>
    </div>
    `;
    document.body.appendChild(Catalog);
}

export function clearPage() {
    const loginFormContainer = document.getElementById('login-form');
    if (loginFormContainer) {loginFormContainer.parentElement.remove();}
    const registerFormContainer = document.getElementById('register-form');
    if (registerFormContainer) {registerFormContainer.parentElement.remove();}
    const personalAreaContainer = document.getElementById('personal-area-content');
    if (personalAreaContainer) {personalAreaContainer.parentElement.remove();}
    const catalogContainer = document.getElementById('catalog-container');
    if (catalogContainer) {catalogContainer.parentElement.remove();}
}