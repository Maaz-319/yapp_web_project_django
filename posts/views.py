from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views import View

from accounts.models import User
from config.api import ApiLoginRequiredMixin, bad_json, fail, form_fail, ok, page_data, read_json

from .forms import PostForm
from .models import Like, Post, with_stats


def posts_page(queryset, request):
    posts, next_page = page_data(with_stats(queryset, request.user), request, lambda post: post.to_dict(request.user))
    return ok({'posts': posts, 'next_page': next_page})


def get_post(request, pk):
    return get_object_or_404(with_stats(Post.objects.all(), request.user), pk=pk)


class FeedView(ApiLoginRequiredMixin, View):
    def get(self, request):
        following = request.user.following_set.values('following')
        return posts_page(Post.objects.filter(Q(author=request.user) | Q(author__in=following)), request)


class UserPostsView(ApiLoginRequiredMixin, View):
    def get(self, request, username):
        user = get_object_or_404(User, username=username)
        return posts_page(Post.objects.filter(author=user), request)


class PostListView(ApiLoginRequiredMixin, View):
    def post(self, request):
        data = read_json(request)
        if data is None:
            return bad_json()
        form = PostForm(data)
        if not form.is_valid():
            return form_fail(form)
        post = form.save(commit=False)
        post.author = request.user
        post.save()
        return ok({'post': get_post(request, post.pk).to_dict(request.user)}, 201)


class PostDetailView(ApiLoginRequiredMixin, View):
    def get(self, request, pk):
        return ok({'post': get_post(request, pk).to_dict(request.user)})

    def patch(self, request, pk):
        post = get_object_or_404(Post, pk=pk)
        if post.author != request.user:
            return fail(403, 'FORBIDDEN', 'You can only edit your own posts.')
        data = read_json(request)
        if data is None:
            return bad_json()
        form = PostForm(data, instance=post)
        if not form.is_valid():
            return form_fail(form)
        post = form.save(commit=False)
        post.edited_at = timezone.now()
        post.save()
        return ok({'post': get_post(request, pk).to_dict(request.user)})

    def delete(self, request, pk):
        post = get_object_or_404(Post, pk=pk)
        if post.author != request.user:
            return fail(403, 'FORBIDDEN', 'You can only delete your own posts.')
        post.delete()
        return ok({'deleted': True})


class LikeView(ApiLoginRequiredMixin, View):
    def post(self, request, pk):
        post = get_object_or_404(Post, pk=pk)
        Like.objects.get_or_create(user=request.user, post=post)
        return like_state(post, True)

    def delete(self, request, pk):
        post = get_object_or_404(Post, pk=pk)
        Like.objects.filter(user=request.user, post=post).delete()
        return like_state(post, False)


def like_state(post, liked):
    return ok({'post_id': post.id, 'liked_by_me': liked, 'like_count': post.likes.count()})
