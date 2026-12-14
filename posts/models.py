from django.conf import settings
from django.db import models
from django.db.models import Count, Exists, OuterRef


class Post(models.Model):
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='posts')
    content = models.CharField(max_length=280)
    created_at = models.DateTimeField(auto_now_add=True)
    edited_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-id']
        indexes = [models.Index(fields=['author', '-id'])]

    def to_dict(self, user):
        return {
            'id': self.id,
            'content': self.content,
            'created_at': self.created_at,
            'edited_at': self.edited_at,
            'is_mine': self.author_id == user.id,
            'is_edited': self.edited_at is not None,
            'like_count': self.like_count,
            'liked_by_me': self.liked_by_me,
            'author': {
                'id': self.author.id,
                'username': self.author.username,
                'display_name': self.author.display_name,
            },
        }


class Like(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='likes')
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['user', 'post'], name='unique_like')]


def with_stats(queryset, user):
    return queryset.select_related('author').annotate(
        like_count=Count('likes'),
        liked_by_me=Exists(Like.objects.filter(post=OuterRef('pk'), user=user)),
    ).order_by('-id')
