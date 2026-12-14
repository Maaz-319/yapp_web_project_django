async function initProfile() {
    if (!await requireUser()) return;
    const username = new URLSearchParams(location.search).get('u') || currentUser.username;
    renderSidebar(username === currentUser.username ? 'profile' : '');

    let profile;
    try {
        profile = (await apiRequest(`/users/${username}/`)).profile;
    } catch (error) {
        document.getElementById('name').textContent = 'User not found';
        return;
    }

    showProfile(profile);
    const actions = document.getElementById('actions');
    if (profile.is_me) {
        const edit = el('button', 'btn btn-secondary', 'Edit profile');
        edit.addEventListener('click', () => openEditor(profile));
        actions.appendChild(edit);
    } else {
        actions.appendChild(followButton(profile, (data) => {
            profile.follower_count = data.follower_count;
            showProfile(profile);
        }));
    }

    document.getElementById('edit-cancel').addEventListener('click', () => (document.getElementById('edit-form').hidden = true));
    document.getElementById('edit-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        clearFieldErrors();
        try {
            const data = await apiRequest('/me/', 'PATCH', {
                display_name: document.getElementById('display_name').value.trim(),
                bio: document.getElementById('bio').value.trim(),
            });
            profile.display_name = data.user.display_name;
            profile.bio = data.user.bio;
            showProfile(profile);
            document.getElementById('edit-form').hidden = true;
            showToast('Profile updated.', 'success');
        } catch (error) {
            showFieldErrors(error.fields);
            if (!Object.keys(error.fields).length) handleError(error);
        }
    });

    pagedList(document.getElementById('posts'), document.getElementById('more'), `/users/${username}/posts/`, 'posts', postCard, 'No posts yet.');
}

function showProfile(profile) {
    document.title = `${profile.display_name} - Yapp`;
    document.getElementById('name').textContent = profile.display_name;
    document.getElementById('handle').textContent = `@${profile.username}`;
    document.getElementById('profile-bio').textContent = profile.bio;
    document.getElementById('joined').textContent = `Joined ${new Date(profile.date_joined).toLocaleDateString()}`;
    document.getElementById('post-count').textContent = `${profile.post_count} Posts`;
    const followers = document.getElementById('followers');
    followers.textContent = `${profile.follower_count} Followers`;
    followers.href = `/connections/?u=${profile.username}&tab=followers`;
    const following = document.getElementById('following');
    following.textContent = `${profile.following_count} Following`;
    following.href = `/connections/?u=${profile.username}&tab=following`;
}

function openEditor(profile) {
    document.getElementById('display_name').value = profile.display_name;
    document.getElementById('bio').value = profile.bio;
    document.getElementById('edit-form').hidden = false;
}

initProfile();
