from django.db import models
from django.contrib.auth.models import User
import os
import uuid
from django.db.models.signals import post_delete
from django.dispatch import receiver

# Create your models here.

def get_upload_path(instance, filename):
    # Use uuid for unique filename and to avoid pk=None issues
    ext = os.path.splitext(filename)[1]
    return os.path.join('images', 'avatars', str(instance.user.id), f'{uuid.uuid4()}{ext}')

class Avatar(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, db_index=True)
    picture = models.ImageField(upload_to=get_upload_path, blank=True, null=True)

    def __str__(self):
        return f"{self.user.username}'s profile picture"
    
    def delete(self, *args, **kwargs):
        if self.picture and os.path.isfile(self.picture.path):
            os.remove(self.picture.path)
        super().delete(*args, **kwargs)
    
@receiver(post_delete, sender=Avatar)
def delete_avatar_file(sender, instance, **kwargs):
    if instance.picture and os.path.isfile(instance.picture.path):
        os.remove(instance.picture.path)