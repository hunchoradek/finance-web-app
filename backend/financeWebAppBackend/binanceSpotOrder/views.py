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



### For Binance

# Market Order
@api_view(['POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def market_order(request, *args, **kwargs):
    try:
        api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
        secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
        client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
        order = client.create_order(symbol = request.data.get("symbol"),
                                    side = request.data.get("side"),
                                    type = "MARKET",
                                    quantity = request.data.get("quantity"))
        return Response(order, status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# Limit Order
@api_view(['POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def limit_order(request, *args, **kwargs):
    try:
        api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
        secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
        client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
        order = client.create_order(symbol = request.data.get("symbol"),
                                    side = request.data.get("side"),
                                    type = "LIMIT",
                                    quantity = request.data.get("quantity"),
                                    timeInForce = "GTC",
                                    price = request.data.get("price"))
        return Response(order, status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# Get active orders of symbol
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_active_orders(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    return Response(client.get_open_orders(symbol = request.query_params.get("symbol")))

# Get all orders of symbol
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_orders(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    return Response(client.get_all_orders(symbol = request.query_params.get("symbol")))

# Cancel an order
@api_view(['DELETE'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def cancel_order(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceApiKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceApiKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com")
    result = client.cancel_order(symbol = "BTCUSDT", orderId = int(request.query_params.get("order_id")))
    return Response(result, status.HTTP_204_NO_CONTENT)



### For Testnet

# Market Order
@api_view(['POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def testnet_market_order(request, *args, **kwargs):
    try:
        api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
        secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
        client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
        order = client.create_order(symbol = request.data.get("symbol"),
                                    side = request.data.get("side"),
                                    type = "MARKET",
                                    quantity = request.data.get("quantity"))
        return Response(order, status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# Limit Order
@api_view(['POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def testnet_limit_order(request, *args, **kwargs):
    try:
        api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
        secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
        client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
        order = client.create_order(symbol = request.data.get("symbol"),
                                    side = request.data.get("side"),
                                    type = "LIMIT",
                                    quantity = request.data.get("quantity"),
                                    timeInForce = "GTC",
                                    price = request.data.get("price"))
        return Response(order, status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# Get active orders of symbol
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_active_testnet_orders(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    return Response(client.get_open_orders(symbol = request.query_params.get("symbol")))

# Get all orders of symbol
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_testnet_orders(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    return Response(client.get_all_orders(symbol = request.query_params.get("symbol")))

# Cancel an order
@api_view(['DELETE'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def cancel_testnet_order(request, *args, **kwargs):
    api_key = get_object_or_404(BinanceTestnetKeys, user = request.user).apiKey
    secret_key = get_object_or_404(BinanceTestnetKeys, user = request.user).secretKey
    client = Client(api_key = api_key, api_secret = secret_key, tld = "com", testnet = True)
    result = client.cancel_order(symbol = "BTCUSDT", orderId = int(request.query_params.get("order_id")))
    return Response(result, status.HTTP_204_NO_CONTENT)
