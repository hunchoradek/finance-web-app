from rest_framework import serializers
from .models import BinanceApiKeys, BinanceTestnetKeys

class BinanceApiKeysSerializer(serializers.ModelSerializer):
    class Meta:
        model = BinanceApiKeys
        fields = ["id", "user", "apiKey", "secretKey"]

class BinanceTestnetKeysSerializer(serializers.ModelSerializer):
    class Meta:
        model = BinanceTestnetKeys
        fields = ["id", "user", "apiKey", "secretKey"]