from flask import Flask, send_from_directory, session, request, jsonify, Blueprint
from flask_cors import CORS
from mapgen import create_map
from werkzeug.utils import secure_filename
import sqlite3
from gpx_function.query_gpx import *
from gpx_function.upload_gpx import *
from friends import *
from groups import *
import sys
import os

# Global variable to store the list of user_id and track_id pairs
user_track_pairs = []

# Create blueprint map
bp = Blueprint("map", __name__, url_prefix="/api/map")


@bp.route("/")
def map():
    # new parts. first, we specify the gpx database location.
    gpx_db_location = "gpx_function/trackDB.sqlite"
    # trying to extract the user id from the session
    user_id = session["user_id"]
    # set up database connection and cursor (can't be done earlier because of threading)
    con = sqlite3.connect(gpx_db_location)
    cur = con.cursor()

    # Check if the user has tracks uploaded
    if not user_has_tracks(con, cur, user_id):
        con.close()
        return jsonify(error="No tracks uploaded for this user"), 400

    # cache the user's most recent points.
    login(con, cur, user_id)

    # the map will display the most recently queried map.
    recent_id = query_last_track(con, cur, user_id)

    # Check if the global list of user_id and track_id pairs is not empty
    if user_track_pairs:
        print("Using user_track_pairs", file=sys.stderr)
        print(user_track_pairs, file=sys.stderr)
        # Use the user_id and track_id pairs from the list
        tracks = [
            {
                "filename": query_track_path(con, cur, pair[0], pair[1]),
                "display_color": query_track_colour(con, cur, pair[0], pair[1]),
                "track_name": query_track_name(con, cur, pair[0], pair[1]),
            }
            for pair in user_track_pairs
        ]
    else:
        # Use the default functionality
        tracks = [
            {
                "filename": query_track_path(con, cur, user_id, recent_id),
                "display_color": query_track_colour(con, cur, user_id, recent_id),
                "track_name": query_track_name(con, cur, user_id, recent_id),
            }
        ]

    # finally, run the query_track_path function which returns the path points, query_track_colour for the colour then create the map.
    folium_map = create_map(tracks)
    html_string = folium_map._repr_html_()
    con.close()

    return send_from_directory("templates", "map.html"), 200


@bp.route("/rename-track", methods=["POST"])
def rename_track():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    track_number = request.json.get("track_id")
    new_name = request.json.get("new_name")
    rename_gpx_track(conn, cur, user_id, track_number, new_name)
    return {"message": "Track renamed successfully"}, 200


@bp.route("/delete-track", methods=["POST"])
def delete_track():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = request.json.get("user_id")
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    track_number = request.json.get("track_id")
    delete_gpx_track(conn, cur, user_id, track_number)
    return {"message": "Track deleted successfully"}, 200


@bp.route("/download-track", methods=["GET"])
def download_track():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    track_id = request.args.get("track_id")
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()

    print(
        "searching for file location of track " + track_id + " for user " + user_id,
        file=sys.stderr,
    )
    file_location = get_file_name(conn, cur, user_id, track_id)
    print("file location is " + file_location, file=sys.stderr)
    return {"file_location": file_location}, 200


@bp.route("/add-track", methods=["POST"])
def add_track_to_queue():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    track_number = query_last_track(conn, cur, user_id)

    new_user_id = request.json.get("user_id")
    new_track_number = request.json.get("track_id")

    user_track_pairs.append((user_id, track_number))
    user_track_pairs.append((new_user_id, new_track_number))

    return {"message": "Tracks added to queue"}, 200


@bp.route("/clear-tracks", methods=["POST"])
def clear_tracks():
    user_track_pairs.clear()
    return {"message": "Tracks cleared"}, 200


@bp.route("/test")
def test_api():
    return {"message": "Hello from Flask!"}


@bp.route("/tracks")
def get_tracks():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    con = sqlite3.connect(gpx_db_location)
    cur = con.cursor()
    user_tracks = query_user_tracks(con, cur, user_id)

    # Convert each tuple into a dictionary
    user_tracks = [
        {"trackID": str(track_number), "trackName": name, "userID": str(user_id)}
        for track_number, name, user_id in user_tracks
    ]
    print(user_tracks)
    return {"tracks": user_tracks}, 200


@bp.route("/track_count")
def get_track_count():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    con = sqlite3.connect(gpx_db_location)
    cur = con.cursor()
    user_tracks = query_user_tracks(con, cur, user_id)
    print(len(user_tracks), file=sys.stderr)
    return {"track_count": len(user_tracks)}, 200


@bp.route("/select-track", methods=["POST"])
def run_function():
    # Extract the track number from the request data
    track_number = request.json.get("track_number")

    # Run query function
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    query_track_path(conn, cur, user_id, track_number)

    return {"message": "Route cached successfully"}, 200


@bp.route("/upload_file", methods=["GET", "POST"])
def upload_file():
    if request.method == "POST":
        # Check if the post request has the file part
        if "file" not in request.files:
            return jsonify(error="No file part"), 400

        f = request.files["file"]

        # If user does not select file, browser also
        # submit an empty part without filename
        if f.filename == "":
            return jsonify(error="No selected file"), 400

        # Create /temp directory if it doesn't exist
        temp_dir = os.path.join(os.getcwd(), "temp")
        if not os.path.exists(temp_dir):
            os.makedirs(temp_dir)

        # Save the file to /temp directory
        file_path = os.path.join(temp_dir, secure_filename(f.filename))
        f.save(file_path)

        try:
            con = sqlite3.connect("gpx_function/trackDB.sqlite")
            cur = con.cursor()
            upload_track(con, cur, session["user_id"], file_path)
        except sqlite3.Error as e:
            print(f"An error occurred: {e.args[0]}")
            return jsonify(error="An error occurred while uploading the file."), 500

        # Delete the file after upload_track has been called
        os.remove(file_path)

        return {"message": "File uploaded successfully"}, 200


@bp.route("/altitudes", methods=["GET", "POST"])
def get_altitudes():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    track_number = query_last_track(conn, cur, user_id)
    altitudes = query_track_alt(conn, cur, user_id, track_number)
    return jsonify(altitudes=altitudes), 200


@bp.route("/distance", methods=["GET", "POST"])
def get_distance():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    track_number = query_last_track(conn, cur, user_id)
    distance = query_track_distance(conn, cur, user_id, track_number)
    return jsonify(distance=distance), 200


@bp.route("/duration", methods=["GET", "POST"])
def get_duration():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    track_number = query_last_track(conn, cur, user_id)
    duration = query_track_duration(conn, cur, user_id, track_number)
    return jsonify(duration=duration), 200


@bp.route("/day", methods=["GET", "POST"])
def get_day():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    track_number = query_last_track(conn, cur, user_id)
    day = query_track_day(conn, cur, user_id, track_number)
    return jsonify(day=day), 200


@bp.route("/friends-list", methods=["GET"])
def get_friends_tracks():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    user_id = session["user_id"]
    conn = sqlite3.connect(gpx_db_location)
    cur = conn.cursor()
    friends_names_and_ids = mutual_friends()
    friends_tracks = []
    for friend_name, friend_id in friends_names_and_ids:
        friend_tracks = query_user_tracks(conn, cur, friend_id)
        for track_number, track_name, _ in friend_tracks:
            friends_tracks.append((friend_name, friend_id, track_name, track_number))
    return {"friends_tracks": friends_tracks}, 200


@bp.route("/groups-list", methods=["GET"])
def get_groups_tracks():
    gpx_db_location = "gpx_function/trackDB.sqlite"
    conn = sqlite3.connect(gpx_db_location)
    conn.row_factory = sqlite3.Row  # Set row_factory to sqlite3.Row
    cur = conn.cursor()
    groups_with_members = [
        dict(row) for row in list_groups_with_members()
    ]  # Convert Row objects to dictionaries
    groups = []

    current_user_id = session.get("user_id")

    for group in groups_with_members:
        # Check if the current user is a member of the group
        if any(member[0] == current_user_id for member in group["members"]):
            members = []
            for user_id, username in group["members"]:
                # Skip the current user
                if user_id == current_user_id:
                    continue
                user_tracks = [
                    {"id": track_id, "name": track_name, "user_id": user_id}
                    for track_id, track_name, user_id in query_user_tracks(
                        conn, cur, user_id
                    )
                ]
                members.append(
                    {"name": username, "id": user_id, "track_ids": user_tracks}
                )
            groups.append({"id": group["id"], "members": members})

    return {"groups": groups}, 200
