from django.urls import path
from . import views

urlpatterns = [
    path('contract/', views.get_contract_by_ticker),
    path('contract/details/', views.get_contract_details),
    path('all-conids/', views.get_all_conids),
    path('market/', views.market_order),
    path('paper/market/', views.paper_market_order),
    path('limit/', views.limit_order),
    path('paper/limit/', views.paper_limit_order),
    path('all-orders/', views.get_open_orders),
    path('cancel-order/', views.cancel_order),
    path('paper/cancel-order/', views.paper_cancel_order),
]