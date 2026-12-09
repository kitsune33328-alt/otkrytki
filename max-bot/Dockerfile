FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl ffmpeg fonts-dejavu-core tzdata && rm -rf /var/lib/apt/lists/* \
    && pip install --no-cache-dir Pillow
WORKDIR /app
COPY max_bot.py start.py catalog.py max-root.pem ./
COPY fonts ./fonts
COPY check_style.py ./
RUN python3 -B check_style.py && rm check_style.py
RUN cat /etc/ssl/certs/ca-certificates.crt /app/max-root.pem > /app/max-ca-bundle.pem
ENV PYTHONUNBUFFERED=1
CMD ["python3", "/app/start.py"]
