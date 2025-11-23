import unittest
from app import app as gaia
from db import get_db
from db import init_db
import os
import shutil


class FlaskAppTests(unittest.TestCase):

    def setUp(self):

        self.app = gaia.test_client()

        # If there is an existing populated user db, duplicate and rename
        # so it can be replaced by a temp one
        if os.path.exists("instance/userdb.sqlite"):
            shutil.copy2("instance/userdb.sqlite",
                         "instance/userdb.sqlite.bak")
        else:
            return

        with gaia.app_context():
            init_db()

    def test_profile(self):

        # Register a test user
        url = "/auth/register"
        test_data = {
            "username": "testuser",
            "email": "testuser@example.com",
            "password": "abc123!",
        }

        self.app.post(url, data=test_data)

        row = None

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

        # Get the profile data of the test user
        response = self.app.get("/api/profile/")

        response_data = response.get_json()

        # Check json values
        self.assertTrue(response_data["email"] == "testuser@example.com")

        self.assertTrue(response_data["username"] == "testuser")

        self.assertTrue(response_data["is_manager"] == 0)

        self.assertTrue(response_data["membership_type"] == 0)

        # Check response code
        self.assertEqual(response.status_code, 200)

        return

    def tearDown(self):

        # Restore the original user db
        shutil.copy2("instance/userdb.sqlite.bak", "instance/userdb.sqlite")


if __name__ == "__main__":
    unittest.main()
