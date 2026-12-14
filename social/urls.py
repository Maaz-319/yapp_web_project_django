from django.urls import path

from . import views

urlpatterns = [
    path('users/', views.SearchView.as_view()),
    path('users/<str:username>/', views.ProfileView.as_view()),
    path('users/<str:username>/follow/', views.FollowView.as_view()),
    path('users/<str:username>/followers/', views.FollowersView.as_view()),
    path('users/<str:username>/following/', views.FollowingView.as_view()),
]
