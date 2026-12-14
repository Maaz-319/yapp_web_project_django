from django.contrib.auth import authenticate, login, logout
from django.shortcuts import get_object_or_404
from django.views import View

from config.api import ApiLoginRequiredMixin, ApiStaffRequiredMixin, bad_json, fail, form_fail, ok, read_json

from .forms import LoginForm, ProfileForm, RegisterForm, StaffForm
from .models import User


class RegisterView(View):
    def post(self, request):
        data = read_json(request)
        if data is None:
            return bad_json()
        form = RegisterForm(data)
        if not form.is_valid():
            return form_fail(form)
        user = form.save()
        return ok({'user': user.to_dict()}, 201)


class LoginView(View):
    def post(self, request):
        data = read_json(request)
        if data is None:
            return bad_json()
        form = LoginForm(data)
        if not form.is_valid():
            return form_fail(form)
        username = form.cleaned_data['identifier'].lower()
        if '@' in username:
            found = User.objects.filter(email=username).first()
            username = found.username if found else ''
        user = authenticate(request, username=username, password=form.cleaned_data['password'])
        if user is None:
            return fail(401, 'INVALID_CREDENTIALS', 'Wrong username, email, or password.')
        login(request, user)
        request.session.set_expiry(60 * 60 * 24 * 30 if form.cleaned_data['remember_me'] else 0)
        return ok({'user': user.to_dict()})


class LogoutView(View):
    def post(self, request):
        logout(request)
        return ok({'message': 'Logged out.'})


class MeView(ApiLoginRequiredMixin, View):
    def get(self, request):
        return ok({'user': request.user.to_dict()})

    def patch(self, request):
        data = read_json(request)
        if data is None:
            return bad_json()
        form = ProfileForm(data, instance=request.user)
        if not form.is_valid():
            return form_fail(form)
        user = form.save()
        return ok({'user': user.to_dict()})


class AdminUserListView(ApiStaffRequiredMixin, View):
    def get(self, request):
        users = User.objects.order_by('id')
        return ok({'users': [user.to_dict() for user in users]})


class AdminUserDetailView(ApiStaffRequiredMixin, View):
    def patch(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        data = read_json(request)
        if data is None:
            return bad_json()
        form = StaffForm(data)
        if not form.is_valid():
            return form_fail(form)
        is_staff = form.cleaned_data['is_staff']
        if user.is_staff and not is_staff and is_last_admin():
            return fail(422, 'LAST_ADMIN', 'The last administrator must remain an admin.')
        user.is_staff = is_staff
        user.save()
        return ok({'user': user.to_dict()})

    def delete(self, request, pk):
        user = get_object_or_404(User, pk=pk)
        if user == request.user:
            return fail(422, 'CANNOT_DELETE_SELF', 'You cannot delete your own account.')
        if user.is_staff and is_last_admin():
            return fail(422, 'LAST_ADMIN', 'The last administrator cannot be deleted.')
        user.delete()
        return ok({'deleted': True, 'id': pk})


def is_last_admin():
    return User.objects.filter(is_staff=True).count() <= 1
