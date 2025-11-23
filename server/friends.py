# Import the get_db function from db.py
from db import get_db

# Use flask to create blueprint for friends pages
from flask import Blueprint, g, request, session, jsonify

# Create blueprint friends
bp = Blueprint("friends", __name__, url_prefix="/api/friends")


# Create a view for a friends add page
@bp.post("/add")
def add():
    # Access HTML form dataflash
    # Get the friend's username that the user inputs
    username = request.form["username"]
    db = get_db()

    # Get the user ID corresponding to that username
    # First search the user database for the username entered
    # Retrieve the row in order to access ID
    try:

        friend_to_add = db.execute(
            "SELECT * FROM user_table WHERE username = ?", (username,)
        ).fetchone()

        # SQLite returns none if there is no db entry, rather than throwing an error
        if friend_to_add == None:
            return jsonify({"error": "User does not exist"}), 400

    except Exception as error:

        return jsonify({"error": error}), 400

    # Check that the user has not tried to add themselves as a friend
    if friend_to_add["user_id"] == session["user_id"]:

        return jsonify({"error": "You cannot add youself as a friend"}), 409

    # Attempt to insert current user ID and friend user ID into friend table
    try:

        db.execute(
            "INSERT INTO friends_table (user_id_1, user_id_2) VALUES (? ,?)",
            (session["user_id"], friend_to_add["user_id"]),
        )
        db.commit()

    # If the friendship already exists, error
    except db.IntegrityError:

        return jsonify({"error": "You have already added this person"}), 409

    # If successful return to friends page
    return jsonify({"success": "Friend added"}), 200


# Create a view for a main friends page
@bp.get("/")
def list():

    db = get_db()
    row_list = None
    username_list = []

    # Return a list of rows that have user_id_1 as the current user
    row_list = db.execute(
        "SELECT * FROM friends_table WHERE user_id_1 = ?", (session["user_id"],)
    ).fetchall()

    # If there are no friends in the friend table
    if list is None:
        return jsonify({"error": "No friends in friend table"}), 400

    # Get the usernames of the friends from the main user table
    for i in range(len(row_list)):

        username = db.execute(
            "SELECT username FROM user_table WHERE user_id = ?",
            (row_list[i]["user_id_2"],),
        ).fetchone()

        # Access the only string in the tuple that was returned by the db query
        username_list.append(username[0])

    # Return a json formatted version of the usernames list
    return jsonify({"success": "Found friends", "usernames": username_list}), 200


# Create a view for a main friends page
@bp.get("/is_mutual")
def is_mutual():

    friend_username = request.form["friend_username"]
    db = get_db()

    # Get the user id of the requested friend
    friend_user_id = db.execute(
        "SELECT user_id FROM user_table WHERE username = ?", (friend_username,)
    ).fetchone()

    # Check if the current user is friends with the requested user
    if (
        db.execute(
            "SELECT * FROM friends_table WHERE user_id_1 = ? AND user_id_2 = ?",
            (session["user_id"], friend_user_id[0]),
        ).fetchone()
    ) == None:

        return jsonify({"error": "You are not mutual friends"}), 400

    # Check if the requested user is friends with the current user
    if (
        db.execute(
            "SELECT * FROM friends_table WHERE user_id_1 = ? AND user_id_2 = ?",
            (friend_user_id[0], session["user_id"]),
        ).fetchone()
    ) == None:

        return jsonify({"error": "You are not mutual friends"}), 400

    # Return a json formatted version of the usernames list
    return jsonify({"success": "You are mutual friends"}), 200


def mutual_friends():
    db = get_db()
    row_list = None
    username_id_list = []

    # Return a list of rows that have user_id_1 as the current user
    row_list = db.execute(
        "SELECT * FROM friends_table WHERE user_id_1 = ?", (session["user_id"],)
    ).fetchall()

    # If there are no friends in the friend table
    if row_list is None:
        return jsonify({"error": "No friends in friend table"}), 400

    # Get the usernames and user_ids of the friends from the main user table
    for i in range(len(row_list)):
        friend_user_id = row_list[i]["user_id_2"]
        username = db.execute(
            "SELECT username FROM user_table WHERE user_id = ?",
            (friend_user_id,),
        ).fetchone()

        # Check if the friendship is mutual
        if (
            db.execute(
                "SELECT * FROM friends_table WHERE user_id_1 = ? AND user_id_2 = ?",
                (friend_user_id, session["user_id"]),
            ).fetchone()
        ) is not None:
            # Access the only string in the tuple that was returned by the db query
            username_id_list.append((username[0], friend_user_id))

    # Return a json formatted version of the usernames and user_ids list
    return username_id_list
