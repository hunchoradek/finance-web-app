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

# @api_view(['GET'])
# @authentication_classes([SessionAuthentication, TokenAuthentication])
# @permission_classes([IsAuthenticated])
# def get_binance_keys(request):
#     api_keys = get_object_or_404(BinanceApiKeys, user = request.user)
#     serializer = BinanceApiKeysSerializer(api_keys)
#     return Response(serializer.data)

# @api_view(['POST'])
# @authentication_classes([SessionAuthentication, TokenAuthentication])
# @permission_classes([IsAuthenticated])
# def post_binance_keys(request):
#     keys, created = BinanceApiKeys.objects.get_or_create(user=request.user)
#     serializer = BinanceApiKeysSerializer(keys, data = request.data, partial=True)
#     if serializer.is_valid():
#         serializer.save()
#         return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
#     return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # profile, created = Profile.objects.get_or_create(user=request.user)
        # serializer = ProfileSerializer(profile, data=request.data, partial=True)
        # if serializer.is_valid():
        #     serializer.save()
        #     return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
        # return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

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


# @api_view(['GET'])
# @authentication_classes([SessionAuthentication, TokenAuthentication])
# @permission_classes([IsAuthenticated])
# def get_binance_testnet_keys(request):
#     api_keys = get_object_or_404(BinanceTestnetKeys, user = request.user)
#     serializer = BinanceTestnetKeysSerializer(api_keys)
#     return Response(serializer.data)

# @api_view(['POST'])
# @authentication_classes([SessionAuthentication, TokenAuthentication])
# @permission_classes([IsAuthenticated])
# def post_binance_testnet_keys(request):
#     keys, created = BinanceTestnetKeys.objects.get_or_create(user=request.user)
#     serializer = BinanceTestnetKeysSerializer(keys, data = request.data, partial=True)
#     if serializer.is_valid():
#         serializer.save()
#         return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
#     return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# @api_view(['GET'])
# @authentication_classes([SessionAuthentication, TokenAuthentication])
# @permission_classes([IsAuthenticated])
# def test_token(request):
#     return Response({"Passed for {}".format(request.user.username)})

# # For Binance

# class BinanceKeysAPIView(APIView):
#     def get(self, request, user):
#         keys = get_object_or_404(BinanceApiKeys, user=user)
#         serializer = BinanceApiKeysSerializer(keys)
#         return Response(serializer.data)

#     def put(self, request, pk):
#         keys = get_object_or_404(BinanceApiKeys, pk=pk)
#         serializer = BinanceApiKeysSerializer(keys, data=request.data)
#         if serializer.is_valid():
#             serializer.save()
#             return Response(serializer.data)
#         return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

# # For Binance Testnet

# class BinanceTestnetKeysAPIView(APIView):
#     def get(self, request, user):
#         keys = get_object_or_404(BinanceTestnetKeys, user=user)
#         serializer = BinanceTestnetKeysSerializer(keys)
#         return Response(serializer.data)

#     def put(self, request, pk):
#         keys = get_object_or_404(BinanceTestnetKeys, pk=pk)
#         serializer = BinanceTestnetKeysSerializer(keys, data=request.data)
#         if serializer.is_valid():
#             serializer.save()
#             return Response(serializer.data)
#         return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)