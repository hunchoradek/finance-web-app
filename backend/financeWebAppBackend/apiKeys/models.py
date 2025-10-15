from django.db import models
from django.contrib.auth.models import User

# Create your models here.

# For Binance

class BinanceApiKeys(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, db_index=True)
    apiKey = models.CharField(max_length=64)
    secretKey = models.CharField(max_length=64)

    def __str__(self):
        return f"{self.user.username}'s Binance api keys"

# For Binance Testnet - paper trading

class BinanceTestnetKeys(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, db_index=True)
    apiKey = models.CharField(max_length=64)
    secretKey = models.CharField(max_length=64)

    def __str__(self):
        return f"{self.user.username}'s Binance Testnet api keys"