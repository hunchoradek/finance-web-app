from django.db import models
from django.contrib.auth.models import User

# Create your models here.

class IbkrAccount(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    live_account_id = models.CharField(max_length=32, null=True, blank=True)
    paper_account_id = models.CharField(max_length=32, null=True, blank=True)

    def __str__(self):
        live = self.live_account_id or "-"
        paper = self.paper_account_id or "-"
        return f"{self.user} - live: {live}; paper: {paper}"