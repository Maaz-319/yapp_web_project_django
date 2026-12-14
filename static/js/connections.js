async function initConnections() {
    if (!await requireUser()) return;
    renderSidebar('');
    const params = new URLSearchParams(location.search);
    const username = params.get('u') || currentUser.username;
    const tab = params.get('tab') === 'following' ? 'following' : 'followers';

    document.getElementById('title').textContent = `@${username} ${tab}`;
    for (const name of ['followers', 'following']) {
        const link = document.getElementById(`tab-${name}`);
        link.href = `/connections/?u=${username}&tab=${name}`;
        if (name === tab) link.classList.add('active');
    }

    pagedList(document.getElementById('users'), document.getElementById('more'), `/users/${username}/${tab}/`, 'users', userCard, 'No users found.');
}

initConnections();
