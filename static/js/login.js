async function initLogin() {
    if (!await requireGuest()) return;
    if (new URLSearchParams(location.search).get('registered')) showToast('Account created. You can log in now.', 'success');

    document.getElementById('login-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFieldErrors();
        try {
            await apiRequest('/auth/login/', 'POST', {
                identifier: document.getElementById('identifier').value.trim(),
                password: document.getElementById('password').value,
                remember_me: document.getElementById('remember_me').checked,
            });
            location.replace('/');
        } catch (error) {
            showFieldErrors(error.fields);
            if (!Object.keys(error.fields).length) showToast(error.message, 'error');
        }
    });
}

initLogin();
