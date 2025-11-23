# Import the get_db function from db.py
from db import get_db

# Use flask to create blueprint for friends pages
from flask import Blueprint, g, request, session, jsonify

# Create blueprint friends
bp = Blueprint("profile", __name__, url_prefix="/api/profile")


@bp.get("/")
def profile():

    db = get_db()

    row = None

    # Get the entire row of the user list
    row = db.execute(
        "SELECT * FROM user_table WHERE user_id = ?", (session["user_id"],)
    ).fetchone()

    # If there is no entry
    if row is None:
        return jsonify({"error": "Could not find db entry"}), 400

    # Return a json formatted version of the row (keys are the same as db keys)
    return (
        jsonify(
            {
                "user_id": row[0],
                "email": row[1],
                "username": row[2],
                "created_at": row[4],
                "is_manager": row[5],
                "membership_type": row[6],
                "subscription_id": row[7],
                "subscription_start_date": row[8],
            }
        ),
        200,
    )
