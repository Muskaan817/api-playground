/**
 * Public API Playground - Logic
 */

// --- Utility Functions ---

/**
 * Show loading spinner in a container
 * @param {HTMLElement} container 
 */
function showLoading(container) {
    container.innerHTML = '<div class="loader"></div>';
}

/**
 * Show error message in a container
 * @param {HTMLElement} container 
 * @param {string} message 
 */
function showError(container, message) {
    container.innerHTML = `<div class="error-msg">❌ ${message}</div>`;
}

/**
 * General fetch wrapper with error handling
 * @param {string} url 
 * @param {HTMLElement} container 
 * @returns {Promise<any>}
 */
async function fetchData(url, container) {
    showLoading(container);
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        showError(container, 'Failed to fetch data. Please try again.');
        console.error('Fetch error:', error);
        return null;
    }
}

// --- Dog Finder ---

const dogDisplay = document.getElementById('dog-display');
const getDogBtn = document.getElementById('get-dog-btn');
const dogExtraBtns = document.getElementById('dog-extra-btns');
const copyDogUrlBtn = document.getElementById('copy-dog-url-btn');

async function getDog() {
    const data = await fetchData('https://dog.ceo/api/breeds/image/random', dogDisplay);
    if (data && data.status === 'success') {
        const imageUrl = data.message;
        
        // Extract breed from URL
        // Example: https://images.dog.ceo/breeds/terrier-welsh/n02093712_3612.jpg
        const parts = imageUrl.split('/');
        const breedPart = parts[parts.indexOf('breeds') + 1];
        const breed = breedPart.split('-').reverse().join(' '); // 'hound-afghan' -> 'afghan hound'

        dogDisplay.innerHTML = `
            <span class="breed-tag">${breed}</span>
            <img src="${imageUrl}" alt="Random Dog" class="dog-img">
        `;
        
        dogExtraBtns.classList.remove('hidden');
        
        // Update copy button listener
        copyDogUrlBtn.onclick = () => {
            navigator.clipboard.writeText(imageUrl).then(() => {
                const originalText = copyDogUrlBtn.innerText;
                copyDogUrlBtn.innerText = 'Copied!';
                setTimeout(() => copyDogUrlBtn.innerText = originalText, 2000);
            });
        };
    }
}

getDogBtn.addEventListener('click', getDog);

// --- Cocktail Mixer ---

const cocktailDisplay = document.getElementById('cocktail-display');
const getCocktailBtn = document.getElementById('get-cocktail-btn');

async function getCocktail() {
    const data = await fetchData('https://www.thecocktaildb.com/api/json/v1/1/random.php', cocktailDisplay);
    if (data && data.drinks && data.drinks.length > 0) {
        const drink = data.drinks[0];
        
        // Gather non-null ingredients
        const ingredients = [];
        for (let i = 1; i <= 15; i++) {
            const ingredient = drink[`strIngredient${i}`];
            const measure = drink[`strMeasure${i}`];
            if (ingredient) {
                ingredients.push(`${measure ? measure.trim() + ' ' : ''}${ingredient}`);
            }
        }

        cocktailDisplay.innerHTML = `
            <div class="cocktail-info">
                <img src="${drink.strDrinkThumb}" alt="${drink.strDrink}" class="cocktail-img">
                <div class="cocktail-name">${drink.strDrink}</div>
                <div class="cocktail-meta">🥃 ${drink.strAlcoholic} &nbsp;|&nbsp; 🍶 ${drink.strGlass}</div>
                <div class="cocktail-ingredients">🧂 ${ingredients.join(', ')}</div>
            </div>
        `;
    }
}

getCocktailBtn.addEventListener('click', getCocktail);

// --- Random User ---

const userDisplay = document.getElementById('user-display');
const getUserBtn = document.getElementById('get-user-btn');

async function getUser() {
    const data = await fetchData('https://randomuser.me/api/', userDisplay);
    if (data && data.results && data.results.length > 0) {
        const user = data.results[0];
        const fullName = `${user.name.first} ${user.name.last}`;
        
        userDisplay.innerHTML = `
            <div class="user-info">
                <img src="${user.picture.large}" alt="${fullName}" class="user-avatar">
                <div class="user-name">${fullName}</div>
                <div class="user-details">
                    <p>📧 ${user.email}</p>
                    <p>🌍 ${user.location.country}</p>
                    <p>📞 ${user.phone}</p>
                </div>
            </div>
        `;
    }
}

getUserBtn.addEventListener('click', getUser);




// --- Advice Slip ---

const adviceDisplay = document.getElementById('advice-display');
const getAdviceBtn = document.getElementById('get-advice-btn');

async function getAdvice() {
    const data = await fetchData('https://api.adviceslip.com/advice', adviceDisplay);
    if (data && data.slip) {
        adviceDisplay.innerHTML = `<div class="advice-text">"${data.slip.advice}"</div>`;
    }
}

getAdviceBtn.addEventListener('click', getAdvice);

// --- Trivia Quiz ---

const triviaDisplay = document.getElementById('trivia-display');
const getTriviaBtn = document.getElementById('get-trivia-btn');

// Helper to decode HTML entities from the API
function decodeHtml(html) {
    const txt = document.createElement('textarea');
    txt.innerHTML = html;
    return txt.value;
}

async function getTrivia() {
    const data = await fetchData('https://opentdb.com/api.php?amount=1&type=multiple', triviaDisplay);
    if (data && data.results && data.results.length > 0) {
        const q = data.results[0];
        const correct = decodeHtml(q.correct_answer);
        
        // Shuffle correct + incorrect answers
        const options = [...q.incorrect_answers.map(decodeHtml), correct]
            .sort(() => Math.random() - 0.5);

        triviaDisplay.innerHTML = `
            <div class="trivia-category">${decodeHtml(q.category)}</div>
            <div class="trivia-question">${decodeHtml(q.question)}</div>
            <div class="trivia-options">
                ${options.map(opt => `
                    <button class="trivia-option" data-answer="${opt}" data-correct="${correct}">${opt}</button>
                `).join('')}
            </div>
            <div class="trivia-result" id="trivia-result"></div>
        `;

        // Add answer check listeners
        triviaDisplay.querySelectorAll('.trivia-option').forEach(btn => {
            btn.addEventListener('click', () => {
                const chosen = btn.dataset.answer;
                const isCorrect = chosen === btn.dataset.correct;
                // Disable all buttons
                triviaDisplay.querySelectorAll('.trivia-option').forEach(b => {
                    b.disabled = true;
                    if (b.dataset.answer === btn.dataset.correct) b.classList.add('correct');
                    else if (b === btn) b.classList.add('wrong');
                });
                document.getElementById('trivia-result').textContent =
                    isCorrect ? '🎉 Correct!' : `❌ Wrong! The answer was: ${btn.dataset.correct}`;
            });
        });
    }
}

getTriviaBtn.addEventListener('click', getTrivia);

// --- Pokemon Explorer ---

const pokemonDisplay = document.getElementById('pokemon-display');
const getPokemonBtn = document.getElementById('get-pokemon-btn');

async function getPokemon() {
    const randomId = Math.floor(Math.random() * 898) + 1;
    const data = await fetchData(`https://pokeapi.co/api/v2/pokemon/${randomId}`, pokemonDisplay);
    
    if (data) {
        const name = data.name;
        const sprite = data.sprites.other['official-artwork'].front_default || data.sprites.front_default;
        const types = data.types.map(t => t.type.name);

        pokemonDisplay.innerHTML = `
            <div class="pokemon-info">
                <img src="${sprite}" alt="${name}" class="pokemon-sprite">
                <div class="pokemon-name">#${data.id} ${name}</div>
                <div class="pokemon-types">
                    ${types.map(type => `<span class="type-badge">${type}</span>`).join('')}
                </div>
            </div>
        `;
    }
}

getPokemonBtn.addEventListener('click', getPokemon);
