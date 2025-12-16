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
    class Meta(object):
        model = Avatar
        fields = ['user', 'picture']
        read_only_fields = ['user']

    def create(self, validated_data):
        return Avatar.objects.create(**validated_data)

    def update(self, instance, validated_data):
        instance.picture = validated_data.get('picture', instance.picture)
        instance.save()
        return instance