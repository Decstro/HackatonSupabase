
export function showResultPopup(result) {
    const popup = document.getElementById('result-popup');
    const popupText = document.getElementById('result-text');

    popupText.textContent = result.toUpperCase();
    popup.classList.remove('hidden');
    popup.classList.add('animate-popup');

    setTimeout(() => {
        popup.classList.remove('animate-popup');
        popup.classList.add('hidden');
    }, 2000);
}

export function shakeHands() {
    const hands = document.querySelectorAll('.hand-icon');
    hands.forEach(hand => {
        hand.classList.add('shake');
        setTimeout(() => {
            hand.classList.remove('shake');
        }, 500);
    });
}
