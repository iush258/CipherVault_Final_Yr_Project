import unittest
from unittest.mock import MagicMock

from fastapi import HTTPException

from app.api.v1.shares import get_active_download_share, get_active_share


class SharedAccessTests(unittest.TestCase):
    def setUp(self):
        self.db = MagicMock()
        self.query = self.db.query.return_value
        self.query.join.return_value = self.query
        self.query.filter.return_value = self.query

        self.share = MagicMock()
        self.share.permission = "view"
        self.file_record = MagicMock()
        self.query.first.return_value = (self.share, self.file_record)

    def test_active_view_share_can_be_used_for_preview(self):
        share, file_record = get_active_share(
            self.db,
            share_id=4,
            recipient_id="recipient-1",
        )

        self.assertIs(share, self.share)
        self.assertIs(file_record, self.file_record)

    def test_view_share_cannot_use_download_access(self):
        with self.assertRaises(HTTPException) as error:
            get_active_download_share(
                self.db,
                share_id=4,
                recipient_id="recipient-1",
            )

        self.assertEqual(error.exception.status_code, 403)

    def test_download_share_can_use_download_access(self):
        self.share.permission = "download"

        share, file_record = get_active_download_share(
            self.db,
            share_id=4,
            recipient_id="recipient-1",
        )

        self.assertIs(share, self.share)
        self.assertIs(file_record, self.file_record)

    def test_missing_share_is_not_accessible(self):
        self.query.first.return_value = None

        with self.assertRaises(HTTPException) as error:
            get_active_share(
                self.db,
                share_id=4,
                recipient_id="recipient-1",
            )

        self.assertEqual(error.exception.status_code, 404)


if __name__ == "__main__":
    unittest.main()
