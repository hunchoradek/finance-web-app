from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from rest_framework.decorators import authentication_classes, permission_classes
from rest_framework.authentication import SessionAuthentication, TokenAuthentication
from rest_framework.permissions import IsAuthenticated

import requests

from .models import IbkrAccount

# Account

# Account informations - live
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_account_data(request, *args, **kwargs):
    accId = get_object_or_404(IbkrAccount, user = request.user).live_account_id
    base_url = "https://localhost:5000/v1/api/"
    endpint = "portfolio/" + accId + "/summary"

    response = requests.get(url=base_url+endpint, verify=False)

    response.raise_for_status()
    return Response(response.json())

# Account informations - paper
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_paper_account_data(request, *args, **kwargs):
    accId = get_object_or_404(IbkrAccount, user = request.user).paper_account_id
    base_url = "https://localhost:5000/v1/api/"
    endpint = "portfolio/" + accId + "/summary"

    response = requests.get(url=base_url+endpint, verify=False)

    response.raise_for_status()
    return Response(response.json())

# Account id - live
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_account_id(request, *args, **kwargs):
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "portfolio/accounts"

    response = requests.get(url=base_url + endpoint, verify=False)
    response.raise_for_status()

    account, created = IbkrAccount.objects.get_or_create(user=request.user)
    account_id = getattr(account, "live_account_id", None)
    
    data = response.json()

    if account.live_account_id is None:
        if data and isinstance(data, list):
            first = data[0]
            account_id = first.get("accountId")

            if account_id and not account_id.startswith("DU"):
                account.live_account_id = account_id
                account.save(update_fields=["live_account_id"])

# Account id - paper
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_paper_account_id(request, *args, **kwargs):
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "portfolio/accounts"

    response = requests.get(url=base_url + endpoint, verify=False)
    response.raise_for_status()

    account, created = IbkrAccount.objects.get_or_create(user=request.user)
    account_id = getattr(account, "paper_account_id", None)
    
    data = response.json()

    if account.paper_account_id is None:
        if data and isinstance(data, list):
            first = data[0]
            account_id = first.get("accountId")

            if account_id and account_id.startswith("DU"):
                account.paper_account_id = account_id
                account.save(update_fields=["paper_account_id"])

    return Response(response.json())

# Portfolio - live
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_portfolio(request, *args, **kwargs):
    accId = get_object_or_404(IbkrAccount, user = request.user).live_account_id
    base_url = "https://localhost:5000/v1/api/"
    endpint = "portfolio/" + accId + "/positions"

    response = requests.get(url=base_url+endpint, verify=False)

    response.raise_for_status()
    return Response(response.json())

# Portfolio - paper
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_paper_portfolio(request, *args, **kwargs):
    accId = get_object_or_404(IbkrAccount, user = request.user).paper_account_id
    base_url = "https://localhost:5000/v1/api/"
    endpint = "portfolio/" + accId + "/positions"

    response = requests.get(url=base_url+endpint, verify=False)

    response.raise_for_status()
    return Response(response.json())



# Market data

# Snapshot
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_snapshot(request, *args, **kwargs):
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "iserver/marketdata/snapshot"

    conid = "conids=" + request.query_params.get("conids")
    fields = "fields=31,55,84,86"
    params = "&".join([conid, fields])
    request_url = "".join([base_url, endpoint, "?", params])

    response = requests.get(url=request_url, verify=False)
    response.raise_for_status()
    return Response(response.json())

# Historical data
@api_view(['GET'])
@authentication_classes([SessionAuthentication, TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_historical_data(request, *args, **kwargs):
    base_url = "https://localhost:5000/v1/api/"
    endpoint = "iserver/marketdata/history"

    conid = "conid=" + request.query_params.get("conid")
    exchange = "exchange=SMART"
    period = "period=" + request.query_params.get("period")
    bar = "bar=" + request.query_params.get("bar")
    outsideRth = "outsideRth=True"
    startTime = "startTime=" + request.query_params.get("startTime")

    params = "&".join([conid, exchange, period, bar, outsideRth, startTime])
    request_url = "".join([base_url, endpoint, "?", params])

    response = requests.get(url=request_url, verify=False)
    response.raise_for_status()
    return Response(response.json())