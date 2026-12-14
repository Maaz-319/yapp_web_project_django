async function initHome() {
    if (!await requireUser()) return;
    renderSidebar('home');
    document.getElementById('greeting').textContent = `Welcome, ${currentUser.display_name}`;
    const content = document.getElementById('content');
    const count = document.getElementById('count');
    const list = document.getElementById('posts');
    const updateCount = () => (count.textContent = `${content.value.length}/280`);
    content.addEventListener('input', updateCount);

    document.getElementById('post-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFieldErrors();
        try {
            const data = await apiRequest('/posts/', 'POST', { content: content.value });
            const empty = list.querySelector('.empty-message');
            if (empty) empty.remove();
            list.prepend(postCard(data.post));
            content.value = '';
            updateCount();
        } catch (error) {
            showFieldErrors(error.fields);
            if (!error.fields.content) handleError(error);
        }
    });

    pagedList(list, document.getElementById('more'), '/feed/', 'posts', postCard, 'No posts in your feed yet. Find people to follow.');
}

initHome();
