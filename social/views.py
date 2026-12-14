from django.db.models import Exists, OuterRef, Q
from django.shortcuts import get_object_or_404
from django.views import View

from accounts.models import User
from config.api import ApiLoginRequiredMixin, fail, ok, page_data

from .models import Follow


def is_following(request, ref):
    return Exists(Follow.objects.filter(follower=request.user, following=OuterRef(ref)))


def user_card(user, following):
    return {**user.public_dict(), 'is_following': following}


class SearchView(ApiLoginRequiredMixin, View):
    def get(self, request):
        q = request.GET.get('q', '').strip()
        if not q:
            return ok({'users': []})
        users = User.objects.filter(Q(username__icontains=q) | Q(display_name__icontains=q))
        users = users.annotate(following=is_following(request, 'pk')).order_by('username')[:20]
        return ok({'users': [user_card(user, user.following) for user in users]})


class ProfileView(ApiLoginRequiredMixin, View):
    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        profile = {
            **user_card(user, user.follower_set.filter(follower=request.user).exists()),
            'date_joined': user.date_joined,
            'follower_count': user.follower_set.count(),
            'following_count': user.following_set.count(),
            'post_count': user.posts.count(),
            'is_me': user == request.user,
        }
        return ok({'profile': profile})


class FollowView(ApiLoginRequiredMixin, View):
    def post(self, request, username):
        user = get_object_or_404(User, username=username)
        if user == request.user:
            return fail(422, 'CANNOT_FOLLOW_SELF', 'You cannot follow yourself.')
        Follow.objects.get_or_create(follower=request.user, following=user)
        return ok({'is_following': True, 'follower_count': user.follower_set.count()})

    def delete(self, request, username):
        user = get_object_or_404(User, username=username)
        Follow.objects.filter(follower=request.user, following=user).delete()
        return ok({'is_following': False, 'follower_count': user.follower_set.count()})


class FollowersView(ApiLoginRequiredMixin, View):
    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        follows = user.follower_set.select_related('follower').annotate(following_back=is_following(request, 'follower'))
        users, next_page = page_data(follows, request, lambda follow: user_card(follow.follower, follow.following_back))
        return ok({'users': users, 'next_page': next_page})


class FollowingView(ApiLoginRequiredMixin, View):
    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        follows = user.following_set.select_related('following').annotate(following_too=is_following(request, 'following'))
        users, next_page = page_data(follows, request, lambda follow: user_card(follow.following, follow.following_too))
        return ok({'users': users, 'next_page': next_page})
