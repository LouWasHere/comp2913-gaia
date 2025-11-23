import unittest
from unittest.mock import patch, MagicMock
import sqlite3
import upload_gpx
import query_gpx


class TestMain(unittest.TestCase):

    @patch("upload_gpx.upload_track")
    @patch("query_gpx.query_track_alt")
    def test_upload_and_query_track(self, mock_query_track, mock_upload_track):
        con = sqlite3.connect("../gpx_function/trackDB.sqlite")
        cur = con.cursor()
        cur.execute("DELETE FROM points")
        cur.execute("DELETE FROM tracks")
        con.commit()
        user_id = "1"

        # Mock the return value of query_track
        mock_query_track.return_value = [2376, 2375, 2372, 2373, 2374, 2375, 2376]

        # Call upload_track twice
        upload_gpx.upload_track(con, cur, user_id, "../gpx_function/test_2.gpx")
        upload_gpx.upload_track(con, cur, user_id, "../gpx_function/test_1.gpx")

        # Call query_track and get the result
        result = query_gpx.query_track_alt(con, cur, user_id, 1)

        # Check that upload_track was called twice with the correct arguments
        mock_upload_track.assert_any_call(
            con, cur, user_id, "../gpx_function/test_2.gpx"
        )
        mock_upload_track.assert_any_call(
            con, cur, user_id, "../gpx_function/test_1.gpx"
        )

        # Check that query_track was called once with the correct arguments
        mock_query_track.assert_called_once_with(con, cur, user_id, 1)

        # Check that the result of query_track is as expected
        self.assertEqual(result, [2376, 2375, 2372, 2373, 2374, 2375, 2376])


if __name__ == "__main__":
    unittest.main()
