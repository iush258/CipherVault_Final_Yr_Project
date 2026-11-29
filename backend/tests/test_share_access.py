import unittest
from datetime import datetime, timedelta, timezone
from unittest.mock import MagicMock

from fastapi import HTTPException

from app.api.v1.shares import (
    get_active_download_share,
    get_active_share,
    list_incoming_shares,
    list_outgoing_shares,
    mark_expired_shares_revoked,
)


class SharedAccessTests(unittest.TestCase):
    def setUp(self):
        self.db = MagicMock()
        self.query = self.db.query.return_value
        self.query.join.return_value = self.query
        self.query.filter.return_value = self.query

        self.share = MagicMock()
        self.share.permission = "view"
        self.share.expires_at = datetime.now(timezone.utc) + timedelta(days=1)
        self.share.revoked_at = None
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

    def test_expired_share_is_denied_and_marked_revoked(self):
        self.share.expires_at = datetime.now(timezone.utc) - timedelta(seconds=1)

        with self.assertRaises(HTTPException) as error:
            get_active_share(
                self.db,
                share_id=4,
                recipient_id="recipient-1",
            )

        self.assertEqual(error.exception.status_code, 404)
        self.assertIsNotNone(self.share.revoked_at)
        self.db.commit.assert_called_once()

    def test_expired_shares_are_marked_revoked_by_cleanup(self):
        self.query.update.return_value = 2

        count = mark_expired_shares_revoked(self.db)

        self.assertEqual(count, 2)
        self.db.commit.assert_called_once()

    def test_incoming_share_includes_expiry_and_excludes_expired_rows(self):
        self.file_record.id = 8
        self.file_record.original_filename = "notes.txt"
        self.share.id = 4
        self.share.file_id = 8
        self.share.created_at = datetime.now(timezone.utc)
        owner = MagicMock()
        owner.email = "owner@example.com"
        self.query.update.return_value = 0
        self.query.all.return_value = [(self.share, self.file_record, owner)]

        shares = list_incoming_shares(
            self.db,
            current_user=MagicMock(id="recipient-1"),
        )

        self.assertEqual(shares[0]["expires_at"], self.share.expires_at)
        filter_sql = " ".join(
            str(expression)
            for call in self.query.filter.call_args_list
            for expression in call.args
        )
        self.assertIn("file_shares.expires_at", filter_sql)

    def test_outgoing_share_includes_expiry(self):
        self.file_record.id = 8
        self.file_record.original_filename = "notes.txt"
        self.share.id = 4
        self.share.file_id = 8
        self.share.created_at = datetime.now(timezone.utc)
        recipient = MagicMock()
        recipient.id = "recipient-1"
        recipient.email = "recipient@example.com"
        self.query.update.return_value = 0
        self.query.all.return_value = [(self.share, self.file_record, recipient)]

        shares = list_outgoing_shares(
            self.db,
            current_user=MagicMock(id="owner-1"),
        )

        self.assertEqual(shares[0]["expires_at"], self.share.expires_at)
        filter_sql = " ".join(
            str(expression)
            for call in self.query.filter.call_args_list
            for expression in call.args
        )
        self.assertIn("file_shares.expires_at", filter_sql)


if __name__ == "__main__":
    unittest.main()
