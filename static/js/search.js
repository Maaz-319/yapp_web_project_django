async function initSearch() {
    if (!await requireUser()) return;
    renderSidebar('search');
    const results = document.getElementById('results');

    document.getElementById('search-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const q = document.getElementById('q').value.trim();
        try {
            const data = await apiRequest(`/users/?q=${encodeURIComponent(q)}`);
            results.replaceChildren(...data.users.map(userCard));
            if (!data.users.length) results.appendChild(el('p', 'empty-message', 'No people found.'));
        } catch (error) {
            handleError(error);
        }
    });
}

initSearch();
