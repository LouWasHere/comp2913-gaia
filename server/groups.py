# Import the get_db function from db.py
from db import get_db

# Use flask to create blueprint for friends pages
from flask import Blueprint, g, request, session, jsonify

import random

import json

# Create blueprint friends
bp = Blueprint("groups", __name__, url_prefix="/api/groups")


def gen_code(taken_codes):
    # Generate random 6 digit int
    code = random.randint(100000, 999999)

    if code in taken_codes:
        code = gen_code(taken_codes)

    return code


# Create a view for a friends add page
@bp.post("/create")
def create():

    db = get_db()

    # Create json list which contains the group creator
    user_id_list = json.dumps([session["user_id"]])

    try:
        taken_codes_db = db.execute("SELECT group_id FROM groups_table").fetchall()
        taken_codes = [code["group_id"] for code in taken_codes_db]

        # Generate random 6 digit int
        group_id = str(gen_code(taken_codes))

        # Create an entry in the db
        db.execute(
            "INSERT INTO groups_table (group_id, user_id_list) VALUES (?, ?)",
            (group_id, user_id_list),
        )
        db.commit()

    # Could not create group
    except db.IntegrityError:
        return jsonify({"error": "Could not create group"}), 409

    return jsonify({"success": "Created group", "code": group_id}), 201


@bp.get("/list_members")
def list_members():

    db = get_db()

    group_id = request.args.get('group_id')

    username_list = []

    # Fetch the list of user ids from the group
    user_id_list = db.execute(
        "SELECT user_id_list FROM groups_table WHERE group_id = ?", (group_id,)
    ).fetchone()

    if user_id_list == None:

        return jsonify({"error": "Group does not exist"}), 400
    
    # Parse the JSON list
    user_id_list = json.loads(user_id_list[0])

    # For each user id in the group, find the username in the user table
    for user_id in user_id_list:

        row = db.execute(
            "SELECT username FROM user_table WHERE user_id = ?", (user_id,)
        ).fetchone()

        # Add this to the username list
        username_list.append(row[0])

    return jsonify({"success": "Found group", "group_members": username_list}), 200


@bp.get("/list_groups")
def list_groups():

    db = get_db()

    groups = []

    groups_list = db.execute(
        "SELECT user_id_list, group_id FROM groups_table"
    ).fetchall()

    if groups_list == None:

        return jsonify({"error": "No groups"}), 400

    for group in groups_list:

        # Convert user id json list to python list
        user_id_list = json.loads(group["user_id_list"])

        # Add a group to the group list if the current user exists within it
        for user_id in user_id_list:
            if user_id == session["user_id"]:
                groups.append(group["group_id"])

    return jsonify({"success": "Found group", "groups": groups}), 200


# Handles db operations, POST or dynamic URL are handled by wrapper functions
def join(group_id):

    db = get_db()

    db_entry = db.execute(
        "SELECT user_id_list FROM groups_table WHERE group_id = ?", (group_id,)
    ).fetchone()

    if db_entry == None:

        return jsonify({"error": "Group does not exist"}), 400

    user_id_list = db_entry["user_id_list"]
    user_id_list = json.loads(user_id_list)
    # Make sure that they haven't already joined the group
    if session["user_id"] in user_id_list:

        return jsonify({"error": "You are already part of this group"}), 400

    # Append the current user to the list
    user_id_list.append(session["user_id"])
    user_id_list = json.dumps(user_id_list)

    # Write the user id list back into the db
    try:

        db.execute(
            "UPDATE groups_table SET user_id_list = ? WHERE group_id = ?",
            (user_id_list, group_id),
        )
        db.commit()

    # If not possible to insert back into table
    except db.IntegrityError as error:

        return jsonify({"error": error}), 400

    return jsonify({"success": "Joined group"}), 200


@bp.post("/join")
def join_manual():

    group_id = request.form["group_id"]

    return join(group_id)

def list_groups_with_members():
    db = get_db()
    groups = []

    groups_list = db.execute(
        "SELECT user_id_list, group_id FROM groups_table"
    ).fetchall()

    if groups_list is None:
        return jsonify({"error": "No groups"}), 400

    for group in groups_list:
        user_id_list = json.loads(group["user_id_list"])
        group_members = []

        for user_id in user_id_list:
            username_row = db.execute(
                "SELECT username FROM user_table WHERE user_id = ?", (user_id,)
            ).fetchone()
            username = (
                username_row["username"] if username_row else None
            )  # Extract username from Row object
            group_members.append((user_id, username))

        groups.append({"id": group["group_id"], "members": group_members})

    return groups
