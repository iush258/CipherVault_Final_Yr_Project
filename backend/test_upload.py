from app.services.storage_service import StorageService


with open("sample.pdf", "rb") as f:
    data = f.read()


result = StorageService.upload_file(
    file_data=data,
    filename="sample.pdf",
    content_type="application/pdf",
)

print(result)