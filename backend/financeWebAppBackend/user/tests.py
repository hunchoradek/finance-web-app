from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status

class UserAuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user_data = {
            'username': 'testuser',
            'password': 'testpass123',
            'email': 'test@example.com'
        }
    
    def test_user_signup(self):
        """Test user can sign up"""
        response = self.client.post('/user/signup/', self.user_data)
        # Signup returns 200, not 201
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(User.objects.filter(username='testuser').exists())
    
    def test_user_login(self):
        """Test user can login"""
        # Create user first
        User.objects.create_user(**self.user_data)
        
        # Try to login
        response = self.client.post('/user/login/', {
            'username': self.user_data['username'],
            'password': self.user_data['password']
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)
    
    def test_token_authentication(self):
        """Test token authentication works"""
        # Create user and get token
        user = User.objects.create_user(**self.user_data)
        response = self.client.post('/user/login/', {
            'username': self.user_data['username'],
            'password': self.user_data['password']
        })
        token = response.data['token']
        
        # Test authenticated endpoint
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        response = self.client.get('/user/test_token')
        self.assertEqual(response.status_code, status.HTTP_200_OK)