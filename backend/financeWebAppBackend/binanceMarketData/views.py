from binance.client import Client

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from apiKeys.models import BinanceApiKeys, BinanceTestnetKeys

from rest_framework.decorators import authentication_classes, permission_classes
from rest_framework.authentication import SessionAuthentication, TokenAuthentication
from rest_framework.permissions import IsAuthenticated

# Create your views here.

# For Binance

# Account data
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_account_data(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    return Response(client.get_account())

# Asset ballance
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def asset_balance(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    return Response(client.get_asset_balance(asset = request.query_params.get("asset")))

# Current price for one symbol
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_symbol_price(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    return Response(client.get_symbol_ticker(symbol = request.query_params.get("symbol")))

# Current prices for all symbols
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_prices(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    return Response(client.get_all_tickers())


# For Testnet

# Account data
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_testnet_account_data(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    return Response(client.get_account())

# Asset ballance
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def testnet_asset_balance(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    return Response(client.get_asset_balance(asset = request.query_params.get("asset")))

# Current price for one symbol
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_testnet_symbol_price(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    return Response(client.get_symbol_ticker(symbol = request.query_params.get("symbol")))

# Current prices for all symbols
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_testnet_prices(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    return Response(client.get_all_tickers())
