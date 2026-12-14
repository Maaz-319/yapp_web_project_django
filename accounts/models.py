from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.db import models


class User(AbstractUser):
    username = models.CharField(
        max_length=20,
        unique=True,
        validators=[RegexValidator(r'^\w{3,20}$', 'Use 3-20 letters, numbers, or underscores.')],
    )
    email = models.EmailField(unique=True)
    display_name = models.CharField(max_length=50)
    bio = models.CharField(max_length=160, blank=True)

    def public_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'display_name': self.display_name,
            'bio': self.bio,
        }

    def to_dict(self):
        return {
            **self.public_dict(),
            'email': self.email,
            'is_staff': self.is_staff,
            'date_joined': self.date_joined,
        }
