from django.urls import path
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.generic import TemplateView


def page(name):
    return ensure_csrf_cookie(TemplateView.as_view(template_name=name))


urlpatterns = [
    path('', page('index.html')),
    path('login/', page('login.html')),
    path('register/', page('register.html')),
    path('search/', page('search.html')),
    path('profile/', page('profile.html')),
    path('connections/', page('connections.html')),
    path('admin/', page('admin.html')),
]
