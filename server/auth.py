from flask import Blueprint, g, request, session, jsonify, make_response

# UUID for non-sequential user IDs
import uuid

# Import regular expressions
import re

# Import WSGI functions
from werkzeug.security import check_password_hash, generate_password_hash

# Import the get_db function from db.py
from db import get_db

# Create blueprint for login, register and logout pages called auth
# Blueprints are a way to organise a group of related views, similar to a file structure
bp = Blueprint("auth", __name__, url_prefix="/auth")


# Create a view for the register page
@bp.post("/register")
def register():

    # Access HTML form dataflash
    email = request.form["email"]
    username = request.form["username"]
    password = request.form["password"]

    db = get_db()

    error = validate_details(username, email, password)

    # Create UUID4 for the user ID
    user_id = str(uuid.uuid4())

    # Insert new user into the database, commit and return to login
    if error is None:
        # Attempt to insert the new user into the db
        try:
            db.execute(
                # db library will prevent SQL injection
                "INSERT INTO user_table (user_id, email, username, password) VALUES (?, ?, ?, ?)",
                (user_id, email, username, generate_password_hash(password)),
            )
            db.commit()

        # If the username is already registered, return an error
        except db.IntegrityError:
            error = "A user already exists with that email or username"

        # If the user is registered, redirect to the login page
        else:
            return jsonify({"success": "Registered successfully!"}), 201

    # return error message if registration unsuccessful code 400
    else:
        return jsonify({"error": error}), 400


# Create a view for the login page
@bp.post("/login")
def login():
    username = request.form["username"]
    password = request.form["password"]

    db = get_db()
    user = None
    user = db.execute(
        "SELECT * FROM user_table WHERE username = ?", (username,)
    ).fetchone()  # Fetch the first row of the query result

    # Check if the username exists and the password is correct
    if user is None:
        return jsonify({"error": "Incorrect credentials"}), 401

    elif not check_password_hash(user["password"], password):
        return jsonify({"error": "Incorrect credentials"}), 401

    session.clear()
    session["user_id"] = user[
        "user_id"
    ]  # Return UUID from database and store in session variable

    return jsonify({"success": "Logged in successfully!"}), 200


# Create a view for the logout page
@bp.post("/logout")
def logout():
    # Clear the session
    session.clear()

    # Create a response
    response = make_response(jsonify({"success": "Logged out successfully!"}), 200)

    # Set a response header to delete the session cookie
    response.set_cookie("session", "", expires=0)

    return response


# Function to check if there is a user_id in the session
# Runs before any view function
@bp.before_app_request
def load_logged_in_user():
    user_id = session.get("user_id")

    # If no user_id in session, clear global variable g
    if user_id is None:
        g.user = None
    else:
        # If there is a user_id in session, store it in global variable g
        g.user = (
            get_db()
            .execute("SELECT * FROM user_table WHERE user_id = ?", (user_id,))
            .fetchone()
        )


def validate_details(username, email, password):
    # checks data entered into the form
    error = None
    if username == "":
        error = "Please enter username"
    elif email == "":
        error = "Please enter email"
    elif password == "":
        error = "Please enter password"
    else:
        db = get_db()
        # checks for duplicate username or email
        users = db.execute("SELECT username, email FROM user_table").fetchall()
        for user in users:
            if user["username"] == username:
                error = "Username already exists"
            elif user["email"] == email:
                error = "Email already exists"
        # checks email and password follow correct format
        pattern = r"^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{6,}$"
        if not re.match(pattern, password):
            error = "Password must be at least 6 characters long and contain at least one number and one special character"
        pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
        if not re.match(pattern, email):
            error = "Invalid email"
    return error
