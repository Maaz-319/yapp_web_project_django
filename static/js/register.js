async function initRegister() {
    if (!await requireGuest()) return;

    document.getElementById('register-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFieldErrors();
        try {
            await apiRequest('/auth/register/', 'POST', {
                username: document.getElementById('username').value.trim(),
                email: document.getElementById('email').value.trim(),
                display_name: document.getElementById('display_name').value.trim(),
                password: document.getElementById('password').value,
            });
            location.replace('/login/?registered=1');
        } catch (error) {
            showFieldErrors(error.fields);
            if (!Object.keys(error.fields).length) showToast(error.message, 'error');
        }
    });
}

initRegister();
