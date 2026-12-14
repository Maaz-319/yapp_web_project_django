from django.urls import path

from . import views

urlpatterns = [
    path('feed/', views.FeedView.as_view()),
    path('posts/', views.PostListView.as_view()),
    path('posts/<int:pk>/', views.PostDetailView.as_view()),
    path('posts/<int:pk>/like/', views.LikeView.as_view()),
    path('users/<str:username>/posts/', views.UserPostsView.as_view()),
]
