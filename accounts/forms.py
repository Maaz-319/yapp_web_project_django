from django import forms
from django.contrib.auth.password_validation import validate_password

from .models import User


class RegisterForm(forms.ModelForm):
    password = forms.CharField()

    class Meta:
        model = User
        fields = ['username', 'email', 'display_name', 'password']

    def clean_username(self):
        return self.cleaned_data['username'].lower()

    def clean_email(self):
        return self.cleaned_data['email'].lower()

    def clean_password(self):
        password = self.cleaned_data['password']
        validate_password(password)
        return password

    def save(self):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data['password'])
        user.save()
        return user


class LoginForm(forms.Form):
    identifier = forms.CharField()
    password = forms.CharField()
    remember_me = forms.BooleanField(required=False)


class ProfileForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ['display_name', 'bio']


class StaffForm(forms.Form):
    is_staff = forms.BooleanField(required=False)
