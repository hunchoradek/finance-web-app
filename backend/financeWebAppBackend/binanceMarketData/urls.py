from django.urls import path
from . import views

urlpatterns = [
    path('', views.get_account_data),
    path('testnet/', views.get_testnet_account_data),
    path('asset-ballance/', views.asset_balance),
    path('testnet/asset-ballance/', views.testnet_asset_balance),
    path('current-price/', views.get_symbol_price),
    path('testnet/current-price/', views.get_testnet_symbol_price),
    path('all-prices/', views.get_all_prices),
    path('testnet/all-prices/', views.get_all_testnet_prices),
    path('klines/', views.get_klines, name='binance-klines'),
    path('testnet/klines/', views.get_testnet_klines, name='testnet-klines'),
    path('24hr-ticker/', views.get_24hr_ticker, name='binance-24hr-ticker'),
    path('testnet/24hr-ticker/', views.get_testnet_24hr_ticker, name='testnet-24hr-ticker'),
    path('order-book/', views.get_order_book, name='binance-order-book'),
    path('testnet/order-book/', views.get_testnet_order_book, name='testnet-order-book'),
]