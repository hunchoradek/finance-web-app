from django.urls import path
from . import views

urlpatterns = [
    path('', views.get_account_data),
    path('paper/', views.get_paper_account_data),
    path('id/', views.get_account_id),
    path('paper/id/', views.get_paper_account_id),
    path('asset-ballance/', views.get_portfolio),
    path('paper/asset-ballance/', views.get_paper_portfolio),
    path('current-price/', views.get_snapshot),
    path('klines/', views.get_historical_data),
]