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

# Historical candlestick data (Klines)
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_klines(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    
    symbol = request.query_params.get("symbol", "BTCUSDT")
    interval = request.query_params.get("interval", "1h")  # 1m, 5m, 15m, 30m, 1h, 4h, 1d, 1w, 1M
    limit = request.query_params.get("limit", 100)  # Default 100 candles
    
    try:
        klines = client.get_klines(symbol=symbol, interval=interval, limit=int(limit))
        return Response(klines)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# 24hr ticker statistics for all symbols
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_24hr_ticker(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    
    try:
        # Get 24hr ticker for all symbols
        ticker = client.get_ticker()
        return Response(ticker)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# Get Order Book
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_order_book(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    
    symbol = request.query_params.get("symbol", "BTCUSDT")
    limit = request.query_params.get("limit", 10)
    
    try:
        order_book = client.get_order_book(symbol=symbol, limit=int(limit))
        return Response(order_book)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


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

# Historical candlestick data (Klines) for Testnet
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_testnet_klines(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    
    symbol = request.query_params.get("symbol", "BTCUSDT")
    interval = request.query_params.get("interval", "1h")  # 1m, 5m, 15m, 30m, 1h, 4h, 1d, 1w, 1M
    limit = request.query_params.get("limit", 100)  # Default 100 candles
    
    try:
        klines = client.get_klines(symbol=symbol, interval=interval, limit=int(limit))
        return Response(klines)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# 24hr ticker statistics for all symbols (Testnet)
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_testnet_24hr_ticker(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    
    try:
        # Get 24hr ticker for all symbols
        ticker = client.get_ticker()
        return Response(ticker)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# Get Order Book (Testnet)
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_testnet_order_book(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    
    symbol = request.query_params.get("symbol", "BTCUSDT")
    limit = request.query_params.get("limit", 10)
    
    try:
        order_book = client.get_order_book(symbol=symbol, limit=int(limit))
        return Response(order_book)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
