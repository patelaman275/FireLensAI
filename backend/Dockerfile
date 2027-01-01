FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend ./backend
COPY public ./public
USER 65534:65534
EXPOSE 8090
CMD ["python","-m","uvicorn","backend.main:app","--host","0.0.0.0","--port","8090","--limit-concurrency","8"]
