import unittest
from map import bp
from app import app as gaia
from flask import Flask, session
import os
from werkzeug.datastructures import FileStorage
from db import init_db
from db import get_db
import shutil


class TestMapRoutes(unittest.TestCase):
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

    def test_map_suite(self):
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
            
        with self.app as c:
            # Open the existing file in binary mode and create a FileStorage object
            file_path = os.path.join("gpx_function", "test_1.gpx")
            with open(file_path, "rb") as f:
                test_file = FileStorage(f)

                # Set the user_id in the session
                with c.session_transaction() as sess:
                    sess["user_id"] = session["user_id"]

                # Send a POST request with the test file
                rv = c.post("/api/map/upload_file", data={"file": test_file})

            # Check if the status code is 200
            self.assertEqual(rv.status_code, 200)

            # Check if the response contains the success message
            self.assertIn(b"File uploaded successfully", rv.data)
            
            # Send a GET request to the map endpoint
            rv = c.get("/api/map/")

            # Check if the status code is 200
            self.assertEqual(rv.status_code, 200)

            # Check if the response contains the map HTML
            self.assertIn(b"<html>", rv.data)
            self.assertIn(b"</html>", rv.data)
            
            rv = c.get("/api/map/day")
            self.assertEqual(rv.status_code, 200)
            
            rv = c.get("/api/map/duration")
            self.assertEqual(rv.status_code, 200)
            
            rv = c.get("/api/map/distance")
            self.assertEqual(rv.status_code, 200)
            
            rv = c.get("/api/map/altitudes")
            self.assertEqual(rv.status_code, 200)
            
            rv = c.post("/api/map/delete-track", json={"user_id": session["user_id"], "track_id": 1})
            
    def tearDown(self):

        # Restore the original user db
        shutil.copy2("instance/userdb.sqlite.bak", "instance/userdb.sqlite")

if __name__ == "__main__":
    unittest.main()
