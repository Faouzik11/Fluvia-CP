FROM python:3.12-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
WORKDIR /app
RUN groupadd --gid 10001 fluvia && useradd --uid 10001 --gid fluvia --no-create-home fluvia \
    && mkdir -p /data /backups && chown fluvia:fluvia /data /backups
COPY requirements.lock.txt ./
RUN python -m pip install --no-cache-dir -r requirements.lock.txt
COPY --chown=fluvia:fluvia app ./app
COPY --chown=fluvia:fluvia scripts ./scripts
USER fluvia
EXPOSE 8000
CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]
