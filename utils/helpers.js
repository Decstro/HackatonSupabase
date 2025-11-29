
export function formatDate(dateString) {
    const options = { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

export function getStoredUsername() {
    return localStorage.getItem('sab_username');
}

export function setStoredUsername(username) {
    localStorage.setItem('sab_username', username);
}
