from app.storage.minio_client import client

print(client.list_buckets())