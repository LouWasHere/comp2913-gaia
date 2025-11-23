import unittest
from app import app as gaia
from db import init_db
from db import get_db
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

    def test_create(self):

        # Create a users
        url = "/auth/register"
        test_data = {
            "username": "testuser",
            "email": "testuser@example.com",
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

        # Test the endpoint
        url = "/api/groups/create"

        response = self.app.post(url)

        response_data = response.get_json()

        self.assertEqual(response.status_code, 201)

        # Check the response was correct
        # Will throw an error if the response group id does not exist in the db
        with gaia.app_context():
            (get_db()
                .execute(
                    "SELECT group_id FROM groups_table WHERE group_id = ?", (response_data["code"],)
                )
                .fetchone())

        return

    def test_list_members(self):

        # Create a user
        url = "/auth/register"
        test_data = {
            "username": "testuser",
            "email": "testuser@example.com",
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

        # Create a group (current user will be only member)
        url = "/api/groups/create"

        group_created = (self.app.post(url).get_json())["code"]

        # Test the endpoint
        url = "api/groups/list_members"
        test_data = {
            "group_id": group_created,
        }

        response = self.app.get(url, query_string=test_data)

        response_data = response.get_json()

        # Check that testuser is in the group
        self.assertEqual(response_data["group_members"][0], "testuser")

        # Check response code
        self.assertEqual(response.status_code, 200)

        return

    def test_list_groups(self):

        # Create a user
        url = "/auth/register"
        test_data = {
            "username": "testuser",
            "email": "testuser@example.com",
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

        # Create a group (current user will be only member)
        url = "/api/groups/create"

        group_created = (self.app.post(url).get_json())["code"]

        # Test the endpoint
        url = "api/groups/list_groups"

        response = self.app.get(url)

        response_data = response.get_json()

        # Check that listed group is the same id as the one created
        self.assertEqual(response_data["groups"][0], group_created)

        # Check response code
        self.assertEqual(response.status_code, 200)

        return

    def test_join(self):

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

        # Create a group
        url = "/api/groups/create"

        group_created = (self.app.post(url).get_json())["code"]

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

        # Test the endpoint
        url = "api/groups/join"
        test_data = {
            "group_id": group_created,
        }

        response = self.app.post(url, data=test_data)

        # Check response code
        self.assertEqual(response.status_code, 200)

        # List the members to check that testuser2 is in the group
        url = "api/groups/list_members"
        test_data = {
            "group_id": group_created,
        }

        response = self.app.get(url, query_string=test_data)

        response_data = response.get_json()

        # Check testuser2 was added to the group
        self.assertEqual(response_data["group_members"][1], "testuser2")

        return

    def tearDown(self):

        # Restore the original user db
        shutil.copy2("instance/userdb.sqlite.bak", "instance/userdb.sqlite")


if __name__ == "__main__":
    unittest.main()
