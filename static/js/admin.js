async function initAdmin() {
    if (!await requireUser()) return;
    if (!currentUser.is_staff) {
        location.replace('/');
        return;
    }
    renderSidebar('admin');
    loadUsers();
}

async function loadUsers() {
    try {
        const data = await apiRequest('/admin/users/');
        document.getElementById('rows').replaceChildren(...data.users.map(userRow));
    } catch (error) {
        handleError(error);
    }
}

function userRow(user) {
    const row = el('tr');
    const role = el('td');
    role.appendChild(el('span', user.is_staff ? 'role-badge role-admin' : 'role-badge', user.is_staff ? 'Admin' : 'User'));
    row.append(
        el('td', 'user-handle', `@${user.username}`),
        el('td', '', user.display_name),
        el('td', 'muted', user.email),
        role,
        el('td', 'muted', new Date(user.date_joined).toLocaleDateString()),
    );
    const actions = el('div', 'admin-actions');
    const toggle = el('button', 'btn btn-secondary btn-small', user.is_staff ? 'Remove admin' : 'Make admin');
    toggle.addEventListener('click', () => adminAction(`/admin/users/${user.id}/`, 'PATCH', { is_staff: !user.is_staff }));
    actions.appendChild(toggle);
    if (user.id !== currentUser.id) {
        const remove = el('button', 'btn btn-danger-solid btn-small', 'Delete');
        remove.addEventListener('click', () => {
            if (confirm(`Delete @${user.username} and all their posts?`)) adminAction(`/admin/users/${user.id}/`, 'DELETE');
        });
        actions.appendChild(remove);
    }
    const cell = el('td');
    cell.appendChild(actions);
    row.appendChild(cell);
    return row;
}

async function adminAction(path, method, body = null) {
    try {
        await apiRequest(path, method, body);
        showToast('Saved.', 'success');
        loadUsers();
    } catch (error) {
        handleError(error);
    }
}

initAdmin();
