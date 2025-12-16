from django.urls import re_path, path
from . import views

urlpatterns = [
    re_path('login', views.login),
    re_path('signup', views.signup),
    re_path('test_token', views.test_token),
    path('avatar', views.ChangeAvatarAPIView.as_view()),
    path('profile', views.get_user_profile),
    path('profile/update', views.update_user_profile),
    path('change-password', views.change_password),
]