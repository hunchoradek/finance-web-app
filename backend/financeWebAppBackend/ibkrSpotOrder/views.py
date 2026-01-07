from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from rest_framework.decorators import authentication_classes, permission_classes
from rest_framework.authentication import SessionAuthentication, TokenAuthentication
from rest_framework.permissions import IsAuthenticated

import requests

from ibkrMarketData.models import IbkrAccount


# Contracts

# Finding contract by symbol
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_contract_by_ticker(request, *args, **kwargs):
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "trsrv/stocks"

    symbols="symbols=" + request.query_params.get("symbols")

    request_url = "".join([base_url, endpoint, "?", symbols])
    response = requests.get(url=request_url, verify=False)

    response.raise_for_status()
    return Response(response.json())

# Finding all conids by exchange
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_conids(request, *args, **kwargs):
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "trsrv/all-conids"

    exchange="exchange=" + request.query_params.get("exchange")

    request_url = "".join([base_url, endpoint, "?", exchange])
    response = requests.get(url=request_url, verify=False)

    response.raise_for_status()
    return Response(response.json())

# Contract details
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_contract_details(request, *args, **kwargs):
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "trsrv/secdef"

    conid="conids=" + request.query_params.get("conids")

    request_url = "".join([base_url, endpoint, "?", conid])
    response = requests.get(url=request_url, verify=False)

    response.raise_for_status()
    return Response(response.json())
    


# Placing and managing orders

# All open orders
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_open_orders(request, *args, **kwargs):
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "iserver/account/orders"

    response = requests.get(url=base_url+endpoint, verify=False)

    response.raise_for_status()
    return Response(response.json())

# Market order
@api_view(['POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def market_order(request, *args, **kwargs):
    try:
        accId = get_object_or_404(IbkrAccount, user = request.user).live_account_id
        base_url = "https://localhost:5000/v1/api/"
        endpoint = "iserver/account/" + accId + "/orders"

        json_body = {
            "orders": [{
                "conid": request.data.get("conid"),
                "orderType": "MKT",
                "side": request.data.get("side"),
                "tif": "DAY",
                "quantity": int(request.data.get("quantity"))
            }]
        }
        response = requests.post(url=base_url+endpoint, verify=False, json=json_body)
        return Response(response.json(), status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(['POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def paper_market_order(request, *args, **kwargs):
    try:
        accId = get_object_or_404(IbkrAccount, user = request.user).paper_account_id
        base_url = "https://localhost:5000/v1/api/"
        endpoint = "iserver/account/" + accId + "/orders"

        json_body = {
            "orders": [{
                "conid": request.data.get("conid"),
                "orderType": "MKT",
                "side": request.data.get("side"),
                "tif": "DAY",
                "quantity": int(request.data.get("quantity"))
            }]
        }
        response = requests.post(url=base_url+endpoint, verify=False, json=json_body)
        return Response(response.json(), status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
# Limit order
@api_view(['POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def limit_order(request, *args, **kwargs):
    try:
        accId = get_object_or_404(IbkrAccount, user = request.user).live_account_id
        base_url = "https://localhost:5000/v1/api/"
        endpoint = "iserver/account/" + accId + "/orders"

        json_body = {
            "orders": [{
                "conid": request.data.get("conid"),
                "orderType": "LMT",
                "price": request.data.get("price"),
                "side": request.data.get("side"),
                "tif": "DAY",
                "quantity": int(request.data.get("quantity"))
            }]
        }
        response = requests.post(url=base_url+endpoint, verify=False, json=json_body)
        return Response(response.json(), status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(['POST'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def paper_limit_order(request, *args, **kwargs):
    try:
        accId = get_object_or_404(IbkrAccount, user = request.user).paper_account_id
        base_url = "https://localhost:5000/v1/api/"
        endpoint = "iserver/account/" + accId + "/orders"

        json_body = {
            "orders": [{
                "conid": request.data.get("conid"),
                "orderType": "LMT",
                "price": request.data.get("price"),
                "side": request.data.get("side"),
                "tif": "DAY",
                "quantity": int(request.data.get("quantity"))
            }]
        }
        response = requests.post(url=base_url+endpoint, verify=False, json=json_body)
        return Response(response.json(), status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
# Canceling orders
@api_view(['DELETE'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def cancel_order(request, *args, **kwargs):
    accId = get_object_or_404(IbkrAccount, user = request.user).live_account_id
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "iserver/account/" + accId + "/order/"
    order_id = request.query_params.get("order_id")

    request_url = "".join([base_url, endpoint, order_id])
    result = requests.delete(url=request_url, verify=False)

    return Response(result.json(), status.HTTP_204_NO_CONTENT)

@api_view(['DELETE'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def paper_cancel_order(request, *args, **kwargs):
    accId = get_object_or_404(IbkrAccount, user = request.user).paper_account_id
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "iserver/account/" + accId + "/order/"
    order_id = request.query_params.get("order_id")

    request_url = "".join([base_url, endpoint, order_id])
    result = requests.delete(url=request_url, verify=False)

    return Response(result.json(), status.HTTP_204_NO_CONTENT)