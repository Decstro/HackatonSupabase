
import { getSystemChoice, determineWinner, RESULTS } from './gameLogic.js';
import { fetchLeaderboard, renderLeaderboard, saveMatch, getOrCreateUser, updateMatchStats } from './leaderboard.js';
import { showResultPopup, shakeHands } from '../utils/animations.js';
import { getStoredUsername, setStoredUsername } from '../utils/helpers.js';

// DOM Elements
const loginSection = document.getElementById('login-section');
const gameSection = document.getElementById('game-section');
const leaderboardSection = document.getElementById('leaderboard-section');
const userInfo = document.getElementById('user-info');
const usernameDisplay = document.getElementById('username-display');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username-input');
const logoutBtn = document.getElementById('logout-btn');
const choiceBtns = document.querySelectorAll('.choice-btn');
const playerScoreSpan = document.getElementById('player-score');
const systemScoreSpan = document.getElementById('system-score');
const resultMessage = document.getElementById('result-message');
const playerChoiceDisplay = document.getElementById('player-choice-display');
const systemChoiceDisplay = document.getElementById('system-choice-display');
const resultArea = document.getElementById('result-area');
const matchOverModal = document.getElementById('match-over-modal');
const matchResultTitle = document.getElementById('match-result-title');
const matchResultMessage = document.getElementById('match-result-message');
const playAgainBtn = document.getElementById('play-again-btn');

// State
let currentUser = null;
let matchPlayerWins = 0;
let matchSystemWins = 0;

// Initialization
async function init() {
    const storedUser = getStoredUsername();
    if (storedUser) {
        await login(storedUser);
    } else {
        showLogin();
        leaderboardSection.classList.remove('hidden');
    }

    await updateLeaderboard();
}

// Auth Functions
async function login(username) {
    // Ensure user exists in DB
    await getOrCreateUser(username);

    currentUser = username;
    setStoredUsername(username);
    usernameDisplay.textContent = username;

    loginSection.classList.add('hidden');
    userInfo.classList.remove('hidden');
    gameSection.classList.remove('hidden');
    leaderboardSection.classList.add('hidden'); // Hide leaderboard during match

    resetMatch();
}

function logout() {
    currentUser = null;
    setStoredUsername('');
    resetMatch();

    userInfo.classList.add('hidden');
    gameSection.classList.add('hidden');
    loginSection.classList.remove('hidden');
    leaderboardSection.classList.remove('hidden');
    resultArea.classList.add('hidden');
}

function showLogin() {
    loginSection.classList.remove('hidden');
    gameSection.classList.add('hidden');
    userInfo.classList.add('hidden');
}

function resetMatch() {
    matchPlayerWins = 0;
    matchSystemWins = 0;
    updateScoreboard();
    resultArea.classList.add('hidden');
    matchOverModal.classList.add('hidden');
}

// Game Functions
async function handleChoice(playerChoice) {
    // Disable buttons during animation
    choiceBtns.forEach(btn => btn.disabled = true);

    const systemChoice = getSystemChoice();
    const result = determineWinner(playerChoice, systemChoice);

    // Update UI with choices immediately or after animation?
    // Let's show choices
    playerChoiceDisplay.textContent = playerChoice;
    systemChoiceDisplay.textContent = systemChoice;

    // Animation effect
    // shakeHands(); // If we had hand icons to shake

    // Show result after small delay
    setTimeout(async () => {
        showResultPopup(result === RESULTS.DRAW ? 'Empate' : (result === RESULTS.WIN ? '¡Ganaste!' : 'Perdiste'));

        if (result === RESULTS.WIN) {
            matchPlayerWins++;
            resultMessage.textContent = "¡Ganaste la ronda!";
        } else if (result === RESULTS.LOSE) {
            matchSystemWins++;
            resultMessage.textContent = "Perdiste la ronda...";
        } else {
            resultMessage.textContent = "¡Es un empate!";
        }

        updateScoreboard();
        resultArea.classList.remove('hidden');

        // Save round to Supabase (history)
        await saveMatch(currentUser, playerChoice, systemChoice, result);

        // Check Match Over
        // Check Match Over
        if (matchPlayerWins >= 2 || matchSystemWins >= 2) {
            await handleMatchOver();
        } else {
            choiceBtns.forEach(btn => btn.disabled = false);
        }

    }, 500);
}

async function handleMatchOver() {
    const isWin = matchPlayerWins > matchSystemWins;

    matchResultTitle.textContent = isWin ? '¡Victoria de Partido!' : 'Derrota de Partido';
    matchResultMessage.textContent = `Resultado final: ${matchPlayerWins} - ${matchSystemWins} `;

    matchOverModal.classList.remove('hidden');

    // Update User Stats (Wins/Losses)
    try {
        await updateMatchStats(currentUser, isWin);
        // await updateLeaderboard(); // Leaderboard is hidden, no need to update DOM yet
    } catch (e) {
        console.error("Error updating stats", e);
    }
}

function updateScoreboard() {
    playerScoreSpan.textContent = matchPlayerWins;
    systemScoreSpan.textContent = matchSystemWins;
}

async function updateLeaderboard() {
    try {
        const data = await fetchLeaderboard();
        renderLeaderboard(data);
    } catch (error) {
        console.error('Failed to update leaderboard:', error);
    }
}

// Event Listeners
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = usernameInput.value.trim();
    if (username) {
        login(username);
    }
});

logoutBtn.addEventListener('click', logout);

choiceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const choice = btn.dataset.choice;
        handleChoice(choice);
    });
});

const closeModalBtn = document.getElementById('close-modal-btn');

playAgainBtn.addEventListener('click', () => {
    resetMatch();
    choiceBtns.forEach(btn => btn.disabled = false);
});

closeModalBtn.addEventListener('click', () => {
    resetMatch();
    choiceBtns.forEach(btn => btn.disabled = false);
});

// Start
init();
