FROM python:3.11-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y build-essential libsqlite3-dev --no-install-recommends && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

COPY entrypoint.sh /app/financeWebAppBackend/entrypoint.sh
RUN chmod +x /app/financeWebAppBackend/entrypoint.sh

WORKDIR /app/financeWebAppBackend

EXPOSE 8000

CMD ["./entrypoint.sh"]