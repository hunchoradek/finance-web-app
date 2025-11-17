from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from rest_framework.authtoken.models import Token

class BinanceMarketDataTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser123',
            password='testpass123',
            email='test@example.com'
        )
        self.token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')
    
    def test_endpoints_require_authentication(self):
        """Test that endpoints require authentication"""
        client = APIClient()  # No auth
        response = client.get('/binance-market-data/all-prices/')
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])
    
    def test_authenticated_user_can_access_endpoints(self):
        """Test authenticated users can access endpoints"""
        # Note: This will fail without valid API keys, but tests the auth flow
        response = self.client.get('/binance-market-data/all-prices/')
        # Will likely return 400 or 404 due to missing API keys, but not 401/403
        self.assertNotIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])