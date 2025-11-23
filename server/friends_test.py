import unittest
from app import app as gaia
from db import init_db
from db import get_db
import os
import shutil
from friends import mutual_friends


class FlaskAppTests(unittest.TestCase):

    def setUp(self):

        self.app = gaia.test_client()
        # self.app.testing = True

        # If there is an existing populated user db, duplicate and rename
        # so it can be replaced by a temp one
        if os.path.exists("instance/userdb.sqlite"):
            shutil.copy2("instance/userdb.sqlite", "instance/userdb.sqlite.bak")
        else:
            return

        with gaia.app_context():
            init_db()

    def test_add(self):

        # Create two users for a friend relation to be made between
        url = "/auth/register"
        test_data = {
            "username": "testuser",
            "email": "testuser@example.com",
            "password": "abc123!",
        }

        self.app.post(url, data=test_data)

        url = "/auth/register"
        test_data = {
            "username": "testuser2",
            "email": "testuser2@example.com",
            "password": "abc123!",
        }

        self.app.post(url, data=test_data)

        # Get the user id of the test user to create a fake session
        with gaia.app_context():
            row = (
                get_db()
                .execute(
                    "SELECT user_id FROM user_table WHERE username = ?", ("testuser",)
                )
                .fetchone()
            )

        session_user_id = row[0] if row else None

        # Create a fake session to allow API request to work
        with self.app.session_transaction() as session:
            session["user_id"] = session_user_id

        # Check valid friend add
        url = "api/friends/add"
        test_data = {
            "username": "testuser2",
        }

        response = self.app.post(url, data=test_data)

        self.assertEqual(response.status_code, 200)

        # Check invalid friend add
        url = "api/friends/add"
        test_data = {
            "username": "asdas",
        }

        response = self.app.post(url, data=test_data)

        self.assertEqual(response.status_code, 400)

        return

    def test_list(self):

        # Create a fake session to allow API request to work
        with self.app.session_transaction() as session:
            session["user_id"] = 123

        response = self.app.get("/api/friends/")

        # Check friends list returns either 200 or 400
        try:
            self.assertEqual(response.status_code, 200)

        except AssertionError:
            self.assertEqual(response.status_code, 400)

        return

    def test_is_mutual(self):

        # Create two users
        url = "/auth/register"
        test_data = {
            "username": "testuser",
            "email": "testuser@example.com",
            "password": "abc123!",
        }

        self.app.post(url, data=test_data)

        url = "/auth/register"
        test_data = {
            "username": "testuser2",
            "email": "testuser2@example.com",
            "password": "abc123!",
        }

        self.app.post(url, data=test_data)

        # Get the user id of the test user to create a fake session
        with gaia.app_context():
            row = (
                get_db()
                .execute(
                    "SELECT user_id FROM user_table WHERE username = ?", ("testuser",)
                )
                .fetchone()
            )

        session_user_id = row[0] if row else None

        with self.app.session_transaction() as session:
            session["user_id"] = session_user_id

        # Add friend in one direction
        url = "api/friends/add"
        test_data = {
            "username": "testuser2",
        }

        self.app.post(url, data=test_data)

        # Create a fake session for the second test user
        with gaia.app_context():
            row = (
                get_db()
                .execute(
                    "SELECT user_id FROM user_table WHERE username = ?", ("testuser2",)
                )
                .fetchone()
            )

        session_user_id = row[0] if row else None

        with self.app.session_transaction() as session:
            session["user_id"] = session_user_id

        # Add friend in other direction
        url = "api/friends/add"
        test_data = {
            "username": "testuser",
        }

        self.app.post(url, data=test_data)

        # Test the is_mutual endpoint
        url = "api/friends/is_mutual"
        test_data = {
            "friend_username": "testuser",
        }

        response = self.app.get(url, data=test_data)

        self.assertEqual(response.status_code, 200)

        return

    def tearDown(self):

        # Restore the original user db
        shutil.copy2("instance/userdb.sqlite.bak", "instance/userdb.sqlite")


if __name__ == "__main__":
    unittest.main()
