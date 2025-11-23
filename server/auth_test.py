import unittest
from app import app as gaia
from db import init_db
import os
import shutil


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

    def test_register(self):

        # Create dummy data
        url = "/auth/register"
        test_credentials = {
            "username": "testuser",
            "email": "testuser@example.com",
            "password": "abc123!",
        }

        # Send post request to API endpoint
        response = self.app.post(url, data=test_credentials)

        # Check response code
        self.assertEqual(response.status_code, 201)

        return

    def test_login_logout(self):

        # Register a user before trying to log in
        # This should be successful as register test has already passed
        self.app.post(
            "/auth/register",
            data={
                "username": "testuser",
                "email": "testuser@example.com",
                "password": "abc123!",
            },
        )

        # Test login

        # Create dummy data
        url = "/auth/login"
        test_credentials = {"username": "testuser", "password": "abc123!"}

        response = self.app.post(url, data=test_credentials)

        self.assertEqual(response.status_code, 200)

        # Test logout

        response = self.app.post("auth/logout")

        self.assertEqual(response.status_code, 200)

        # Check session was cleared
        self.assertTrue("session=;" in response.headers.get("Set-Cookie"))

        return

    def tearDown(self):

        # Restore the original user db
        shutil.copy2("instance/userdb.sqlite.bak", "instance/userdb.sqlite")


if __name__ == "__main__":
    unittest.main()
