from flask import Flask
from flask_cors import CORS
from gpx_function.query_gpx import *
from gpx_function.upload_gpx import *
from friends import *
from groups import *

# Import local db.py
import db

# Import local auth.py
import auth

# Import local friends.py
import friends

# Import local stripecall.py
import stripecall

# Import local profile.py
import profile

# Import local groups.py
import groups

# Import local map.py
import map

# Import local membership.py
import membership

# Needed for creating the instance folder and generating random key
import os


# Create and configure the flask application
def create_app():
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        SECRET_KEY="dev",
        DATABASE=os.path.join(app.instance_path, "userdb.sqlite"),
        SESSION_COOKIE_SECURE=True,
        SESSION_COOKIE_SAMESITE="None",
    )

    db.init_app(app)
    CORS(app, supports_credentials=True)

    app.config["CORS_ORIGINS"] = "*"

    app.register_blueprint(auth.bp)
    app.register_blueprint(friends.bp)
    app.register_blueprint(stripecall.bp)
    app.register_blueprint(groups.bp)
    app.register_blueprint(map.bp)
    app.register_blueprint(membership.bp)
    app.register_blueprint(profile.bp)

    # Configure default upload path for files
    app.config["UPLOAD_FOLDER"] = "gpx_function/gpx"

    # Create a path to the instance folder
    try:
        os.makedirs(app.instance_path)
    except OSError:
        pass

    return app


app = create_app()
