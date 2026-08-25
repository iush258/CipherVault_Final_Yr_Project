# import os

# from cryptography.hazmat.primitives.ciphers.aead import AESGCM

# from app.core.config import settings


# class EncryptionService:

#     @staticmethod
#     def encrypt(data: bytes):
#         nonce = os.urandom(12)

#         aesgcm = AESGCM(settings.ENCRYPTION_KEY)

#         encrypted_data = aesgcm.encrypt(
#             nonce,
#             data,
#             None,
#         )

#         return nonce + encrypted_data

#     @staticmethod
#     def decrypt(data: bytes):
#         nonce = data[:12]
#         encrypted_data = data[12:]

#         aesgcm = AESGCM(settings.ENCRYPTION_KEY)

#         return aesgcm.decrypt(SS
#             nonce,
#             encrypted_data,
#             None,
#         )