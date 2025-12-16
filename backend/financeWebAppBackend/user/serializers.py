from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Avatar

class UserSerializer(serializers.ModelSerializer):
    class Meta(object):
        model = User
        fields = ['id', 'username', 'password', 'email']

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