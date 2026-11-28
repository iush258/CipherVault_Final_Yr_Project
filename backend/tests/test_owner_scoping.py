import unittest
from unittest.mock import MagicMock

from app.models.file import File
from app.models.folder import Folder
from app.repositories.file_repository import FileRepository
from app.repositories.folder_repository import FolderRepository


class OwnerScopingTests(unittest.TestCase):
    def assert_owner_filter(self, query, owner_id):
        expressions = query.filter.call_args.args
        owner_expression = next(
            expression
            for expression in expressions
            if getattr(getattr(expression, "left", None), "name", None) == "owner_id"
        )
        self.assertEqual(owner_expression.right.value, owner_id)

    def test_file_lookup_is_scoped_to_owner(self):
        db = MagicMock()
        query = db.query.return_value

        FileRepository.get_by_id(db, file_id=7, owner_id="user-a")

        db.query.assert_called_once_with(File)
        self.assert_owner_filter(query, "user-a")

    def test_file_list_is_scoped_to_owner(self):
        db = MagicMock()
        query = db.query.return_value

        FileRepository.get_by_owner(db, owner_id="user-a")

        db.query.assert_called_once_with(File)
        self.assert_owner_filter(query, "user-a")

    def test_folder_lookup_is_scoped_to_owner(self):
        db = MagicMock()
        query = db.query.return_value

        FolderRepository.get_by_id(db, folder_id=3, owner_id="user-a")

        db.query.assert_called_once_with(Folder)
        self.assert_owner_filter(query, "user-a")

    def test_folder_children_are_scoped_to_owner(self):
        db = MagicMock()
        query = db.query.return_value

        FolderRepository.get_children(
            db,
            parent_id=3,
            owner_id="user-a",
        )

        db.query.assert_called_once_with(Folder)
        self.assert_owner_filter(query, "user-a")


if __name__ == "__main__":
    unittest.main()
