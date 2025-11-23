# Import the get_db function from db.py
from db import get_db

from flask import Blueprint, g, request, session, jsonify

# Create blueprint memberships
bp = Blueprint("membership", __name__, url_prefix="/api/membership")

import sys


@bp.get("/get")
def get():

    db = get_db()

    try:
        row = db.execute(
            "SELECT membership_type FROM user_table WHERE user_id = ?",
            (session["user_id"],),
        ).fetchone()

        if row is None:
            return jsonify({"error": "User not found"}), 404

        membership_type = row["membership_type"]

    except db.IntegrityError as error:

        return jsonify({"error": str(error)}), 400

    return jsonify({"membership_type": membership_type}), 200


# Change the membership type of a user
@bp.post("/change")
def change():

    db = get_db()

    membership_type = request.form["membership_type"]

    try:

        db.execute(
            "UPDATE user_table SET membership_type = ? WHERE user_id = ?",
            (membership_type, session["user_id"]),
        )
        db.commit()

    # If not possible to update table
    except db.IntegrityError as error:

        return jsonify({"error": error}), 400

    return jsonify({"success": "Changed membership type"}), 200


@bp.get("/count")
def count():

    db = get_db()

    try:
        rows = db.execute(
            "SELECT membership_type, subscription_start_date FROM user_table"
        ).fetchall()

        memberships = []

        for row in rows:
            membership = {}
            if row["membership_type"] != 0:
                membership["tier"] = row["membership_type"]
                membership["start_date"] = row["subscription_start_date"]

                memberships.append(membership)

    except db.IntegrityError as error:
        return jsonify({"error": str(error)}), 400

    return jsonify({"memberships": memberships}), 200
