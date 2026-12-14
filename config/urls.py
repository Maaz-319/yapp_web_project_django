from django.urls import include, path

urlpatterns = [
    path('api/v1/', include('accounts.urls')),
    path('api/v1/', include('posts.urls')),
    path('api/v1/', include('social.urls')),
    path('', include('pages.urls')),
]
