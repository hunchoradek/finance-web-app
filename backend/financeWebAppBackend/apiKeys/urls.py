from django.urls import path
from . import views

urlpatterns = [
    path('binance/', views.binance_keys),
    path('testnet/', views.binance_testnet_keys),
]