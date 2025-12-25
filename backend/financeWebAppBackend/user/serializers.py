from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Avatar

class UserSerializer(serializers.ModelSerializer):
    class Meta(object):
        model = User
        fields = ['id', 'username', 'password', 'email', 'first_name', 'last_name']
        extra_kwargs = {
            'password': {'write_only': True},
            'email': {'required': False, 'allow_blank': True},
            'first_name': {'required': False, 'allow_blank': True},
            'last_name': {'required': False, 'allow_blank': True},
        }

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

class AvatarSerializer(serializers.ModelSerializer):
    # expose a URL-safe path for the frontend to load (e.g. "/media/...")
    picture_url = serializers.SerializerMethodField(read_only=True)

    class Meta(object):
        model = Avatar
        fields = ['user', 'picture', 'picture_url']
        read_only_fields = ['user', 'picture_url']

    def get_picture_url(self, obj):
        try:
            return obj.picture.url
        except Exception:
            return None

    def create(self, validated_data):
        return Avatar.objects.create(**validated_data)

    def update(self, instance, validated_data):
        instance.picture = validated_data.get('picture', instance.picture)
        instance.save()
        return instance