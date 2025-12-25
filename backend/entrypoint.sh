#!/bin/sh
set -e

# Apply database migrations
python manage.py migrate --noinput

# Create superuser if env vars are set
if [ -n "$DJANGO_SUPERUSER_USERNAME" ] && [ -n "$DJANGO_SUPERUSER_EMAIL" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
  python manage.py shell << END
from django.contrib.auth import get_user_model
User = get_user_model()
username = "$DJANGO_SUPERUSER_USERNAME"
email = "$DJANGO_SUPERUSER_EMAIL"
password = "$DJANGO_SUPERUSER_PASSWORD"
if not User.objects.filter(username=username).exists():
    User.objects.create_superuser(username=username, email=email, password=password)
END
fi

# Collect static files
python manage.py collectstatic --noinput || true

# Start the server
if command -v gunicorn >/dev/null 2>&1; then
  exec gunicorn financeWebAppBackend.wsgi:application --bind 0.0.0.0:8000 --workers 2
else
  exec python manage.py runserver 0.0.0.0:8000
fi