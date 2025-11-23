import unittest
from app import app as gaia
from db import init_db
from db import get_db
import os
import shutil


class FlaskAppTests(unittest.TestCase):

    def setUp(self):

        self.app = gaia.test_client()

        # If there is an existing populated user db, duplicate and rename
        # so it can be replaced by a temp one
        if os.path.exists("instance/userdb.sqlite"):
            shutil.copy2("instance/userdb.sqlite", "instance/userdb.sqlite.bak")
        else:
            return

        with gaia.app_context():
            init_db()

    def test_get(self):

        # Create a single user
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

        # Create a fake session to allow API request to work
        with self.app.session_transaction() as session:
            session["user_id"] = session_user_id

        # Check the endpoint
        url = "/api/membership/get"

        response = self.app.get(url)

        response_data = response.get_json()

        self.assertEqual(response.status_code, 200)

        self.assertTrue(response_data["membership_type"] == 0)

        pass

    def test_change(self):

        # Create a single user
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

        # Create a fake session to allow API request to work
        with self.app.session_transaction() as session:
            session["user_id"] = session_user_id

        # Check the endpoint
        url = "/api/membership/change"
        test_data = {
            "membership_type": "1",
        }

        response = self.app.post(url, data=test_data)

        self.assertEqual(response.status_code, 200)

        # Get the membership value now in the db
        url = "/api/membership/get"

        response = self.app.get(url)

        response_data = response.get_json()

        self.assertTrue(response_data["membership_type"] == 1)

        return

    def test_count(self):

        # Create a single user
        url = "/auth/register"
        test_data = [
            {
                "username": "testuser1",
                "email": "testuser1@example.com",
                "password": "abc123!",
            },
            {
                "username": "testuser2",
                "email": "testuser2@example.com",
                "password": "abc123!",
            },
            {
                "username": "testuser3",
                "email": "testuser3@example.com",
                "password": "abc123!",
            },
            {
                "username": "testuser4",
                "email": "testuser4@example.com",
                "password": "abc123!",
            },
        ]
        dates = ["2021-01-01", "2021-02-01", "2021-03-01", "2021-04-01"]

        for user in test_data:
            self.app.post(url, data=user)

        # Get the user id of the test user to create a fake session
        with gaia.app_context():
            db = get_db()
            rows = db.execute("SELECT user_id FROM user_table").fetchall()

            session_user_ids = [row[0] for row in rows]

            count = 0

            for session_user_id in session_user_ids:
                db.execute(
                    "UPDATE user_table SET membership_type = ?, subscription_start_date = ? WHERE user_id = ?",
                    (
                        count,
                        dates[count],
                        session_user_id,
                    ),
                )
                db.commit()
                count += 1

        # Get the membership value now in the db
        url = "/api/membership/count"

        response = self.app.get(url)

        response_data = response.get_json()

        expected = [
            {"start_date": "2021-02-01", "tier": 1},
            {"start_date": "2021-03-01", "tier": 2},
            {"start_date": "2021-04-01", "tier": 3},
        ]

        for expected_data in expected:
            self.assertTrue(expected_data in response_data["memberships"])

        self.assertEqual(len(response_data["memberships"]), 3)

        return

    def tearDown(self):

        # Restore the original user db
        shutil.copy2("instance/userdb.sqlite.bak", "instance/userdb.sqlite")


if __name__ == "__main__":
    unittest.main()
