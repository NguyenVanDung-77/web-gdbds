FROM python:3.13-alpine
RUN pip install --no-cache-dir bcrypt==4.3.0
WORKDIR /tool
COPY admin.py .
ENTRYPOINT ["python", "/tool/admin.py"]