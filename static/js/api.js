let currentUser = null;

function getCsrfToken() {
    const cookie = document.cookie.split('; ').find((item) => item.startsWith('csrftoken='));
    return cookie ? cookie.split('=')[1] : '';
}

async function apiRequest(path, method = 'GET', body = null) {
    const response = await fetch(`/api/v1${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': getCsrfToken() },
        body: body ? JSON.stringify(body) : null,
        credentials: 'same-origin',
    });
    let envelope = null;
    try {
        envelope = await response.json();
    } catch {
        envelope = null;
    }
    if (!envelope || !envelope.success) {
        const error = envelope ? envelope.error : {};
        throw {
            status: response.status,
            message: error.message || 'The request could not be completed.',
            fields: error.fields || {},
        };
    }
    return envelope.data;
}

function el(tag, className = '', text = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
}

function showToast(message, type = 'info') {
    const toast = el('div', `toast toast-${type}`, message);
    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

function handleError(error) {
    if (error.status === 401) {
        location.replace('/login/');
        return;
    }
    showToast(error.message, 'error');
}

function showFieldErrors(fields) {
    for (const [field, message] of Object.entries(fields)) {
        const input = document.getElementById(field);
        const error = document.getElementById(`${field}-error`);
        if (input) input.classList.add('error');
        if (error) error.textContent = message;
    }
}

function clearFieldErrors() {
    document.querySelectorAll('.error').forEach((input) => input.classList.remove('error'));
    document.querySelectorAll('.error-message').forEach((error) => (error.textContent = ''));
}

function formatDate(value) {
    return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

async function requireUser() {
    try {
        const data = await apiRequest('/me/');
        currentUser = data.user;
        return currentUser;
    } catch (error) {
        handleError(error);
        return null;
    }
}

async function requireGuest() {
    try {
        await apiRequest('/me/');
        location.replace('/');
        return false;
    } catch {
        return true;
    }
}

function navIcon(path) {
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.classList.add('nav-icon');
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', path);
    icon.appendChild(line);
    return icon;
}

function renderSidebar(active) {
    const nav = el('nav', 'nav');
    const logo = el('a', 'nav-logo');
    logo.href = '/';
    logo.append(el('span', 'logo-mark', 'Y'), el('span', '', 'Yapp'));
    nav.appendChild(logo);
    const links = [
        ['home', 'Home', '/', 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z'],
        ['search', 'Search', '/search/', 'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16m6 14 5 5'],
        ['profile', 'My Profile', `/profile/?u=${currentUser.username}`, 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0'],
    ];
    if (currentUser.is_staff) links.push(['admin', 'Admin', '/admin/', 'M4 4h16v16H4zM4 10h16M10 10v10']);
    for (const [key, label, href, icon] of links) {
        const link = el('a', key === active ? 'nav-link active' : 'nav-link');
        link.href = href;
        link.append(navIcon(icon), el('span', '', label));
        nav.appendChild(link);
    }
    nav.appendChild(el('span', 'nav-user', `@${currentUser.username}`));
    const logout = el('button', 'btn btn-secondary nav-logout', 'Log out');
    logout.addEventListener('click', async () => {
        await apiRequest('/auth/logout/', 'POST');
        location.replace('/login/');
    });
    nav.appendChild(logout);
    document.getElementById('site-nav').replaceChildren(nav);
}

function postCard(post) {
    const card = el('article', 'tweet-card');
    const top = el('div', 'tweet-top');
    const author = el('a', 'tweet-author', post.author.display_name);
    author.href = `/profile/?u=${post.author.username}`;
    top.append(author, el('span', 'tweet-handle', `@${post.author.username}`), el('time', '', formatDate(post.created_at)));
    const content = el('p', 'tweet-content', post.content);
    card.append(top, content);
    if (post.is_edited) card.appendChild(el('span', 'muted', 'Edited'));

    const actions = el('div', 'tweet-actions');
    const like = el('button', 'like-button');
    const showLike = () => {
        like.className = post.liked_by_me ? 'like-button liked' : 'like-button';
        like.replaceChildren(el('span', 'like-heart', post.liked_by_me ? '♥' : '♡'), el('span', '', String(post.like_count)));
    };
    showLike();
    like.addEventListener('click', async () => {
        try {
            const data = await apiRequest(`/posts/${post.id}/like/`, post.liked_by_me ? 'DELETE' : 'POST');
            post.liked_by_me = data.liked_by_me;
            post.like_count = data.like_count;
            showLike();
        } catch (error) {
            handleError(error);
        }
    });
    actions.appendChild(like);

    if (post.is_mine) {
        const edit = el('button', 'btn btn-secondary btn-small', 'Edit');
        edit.addEventListener('click', () => {
            actions.hidden = true;
            content.replaceWith(postEditor(post, card));
        });
        const remove = el('button', 'btn btn-secondary btn-small btn-danger', 'Delete');
        remove.addEventListener('click', async () => {
            if (!confirm('Delete this post?')) return;
            try {
                await apiRequest(`/posts/${post.id}/`, 'DELETE');
                card.remove();
            } catch (error) {
                handleError(error);
            }
        });
        actions.append(edit, remove);
    }
    card.appendChild(actions);
    return card;
}

function postEditor(post, card) {
    const editor = el('div', 'tweet-editor');
    const box = el('textarea');
    box.value = post.content;
    box.maxLength = 280;
    const cancel = el('button', 'btn btn-secondary', 'Cancel');
    const save = el('button', 'btn btn-primary', 'Save');
    cancel.addEventListener('click', () => card.replaceWith(postCard(post)));
    save.addEventListener('click', async () => {
        try {
            const data = await apiRequest(`/posts/${post.id}/`, 'PATCH', { content: box.value });
            card.replaceWith(postCard(data.post));
        } catch (error) {
            showToast(error.fields.content || error.message, 'error');
        }
    });
    editor.append(box, cancel, save);
    return editor;
}

function followButton(user, onChange = null) {
    const button = el('button');
    const show = () => {
        button.className = user.is_following ? 'btn btn-secondary' : 'btn btn-primary';
        button.textContent = user.is_following ? 'Following' : 'Follow';
    };
    show();
    button.addEventListener('click', async () => {
        button.disabled = true;
        try {
            const data = await apiRequest(`/users/${user.username}/follow/`, user.is_following ? 'DELETE' : 'POST');
            user.is_following = data.is_following;
            show();
            if (onChange) onChange(data);
        } catch (error) {
            handleError(error);
        }
        button.disabled = false;
    });
    return button;
}

function userCard(user) {
    const card = el('article', 'user-card');
    const details = el('div');
    const name = el('a', 'user-card-name', user.display_name);
    name.href = `/profile/?u=${user.username}`;
    details.append(name, el('div', 'muted', `@${user.username}`), el('p', '', user.bio));
    card.appendChild(details);
    if (user.username !== currentUser.username) card.appendChild(followButton(user));
    return card;
}

function pagedList(list, button, path, key, render, emptyText) {
    let page = 1;
    async function load() {
        button.disabled = true;
        button.textContent = 'Loading…';
        try {
            const data = await apiRequest(`${path}?page=${page}`);
            data[key].forEach((item) => list.appendChild(render(item)));
            if (page === 1 && data[key].length === 0) list.appendChild(el('p', 'empty-message', emptyText));
            page = data.next_page;
            button.hidden = !page;
        } catch (error) {
            handleError(error);
        }
        button.disabled = false;
        button.textContent = 'Load more';
    }
    button.addEventListener('click', load);
    load();
}
