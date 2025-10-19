from django.urls import path
from . import views

urlpatterns = [
    path('market/', views.market_order),
    path('testnet/market/', views.testnet_market_order),
    path('limit/', views.limit_order),
    path('testnet/limit/', views.testnet_limit_order),
    path('active-orders/', views.get_active_orders),
    path('testnet/active-orders/', views.get_active_testnet_orders),
    path('all-orders/', views.get_all_orders),
    path('testnet/all-orders/', views.get_all_testnet_orders),
    path('cancel-order/', views.cancel_order),
    path('testnet/cancel-order/', views.cancel_testnet_order),
]