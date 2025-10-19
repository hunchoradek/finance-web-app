from django.contrib import admin
from .models import BinanceApiKeys, BinanceTestnetKeys

# Register your models here.

admin.site.register(BinanceApiKeys)
admin.site.register(BinanceTestnetKeys)