from rest_framework.decorators import api_view
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from .models import BinanceApiKeys, BinanceTestnetKeys
from .serializers import BinanceApiKeysSerializer, BinanceTestnetKeysSerializer

from rest_framework.decorators import authentication_classes, permission_classes
from rest_framework.authentication import SessionAuthentication, TokenAuthentication
from rest_framework.permissions import IsAuthenticated

# Create your views here.

# For Binance

@api_view(['GET', 'POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def binance_keys(request, *args, **kwargs):
    method = request.method
    if method == "GET":
        api_keys = get_object_or_404(BinanceApiKeys, user = request.user)
        serializer = BinanceApiKeysSerializer(api_keys, many=False)
        return Response(serializer.data)
    elif method == "POST":
        keys, created = BinanceApiKeys.objects.get_or_create(user=request.user)
        serializer = BinanceApiKeysSerializer(keys, data = request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# For Binance Testnet

@api_view(['GET', 'POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def binance_testnet_keys(request, *args, **kwargs):
    method = request.method
    if method == "GET":
        api_keys = get_object_or_404(BinanceTestnetKeys, user = request.user)
        serializer = BinanceTestnetKeysSerializer(api_keys, many=False)
        return Response(serializer.data)
    elif method == "POST":
        keys, created = BinanceTestnetKeys.objects.get_or_create(user=request.user)
        serializer = BinanceTestnetKeysSerializer(keys, data = request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
