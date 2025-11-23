import sqlite3 as sql
import click # Used to create CLI command
from flask import current_app, g

# Create a database connection if one does not already exist
# Otherwise, return the existing connection
def get_db():
    if "db" not in g:
        g.db = sql.connect(
            current_app.config["DATABASE"], detect_types=sql.PARSE_DECLTYPES
        )
        g.db.row_factory = sql.Row
    return g.db


# Initialise the database by reading the SQL file through the open connection
def init_db():
    db = get_db()
    with current_app.open_resource("userdb.sql") as sql_file: 
        db.executescript(sql_file.read().decode("utf8"))

        
# Create a CLI command to call the init_db function
@click.command("initdb")
def init_db_command():
    init_db()
    click.echo("Initialized the database")

# Close the database at the end of the request
def close_db(e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()

# Register the init_db_command and close_db with the application
def init_app(app):
    app.teardown_appcontext(close_db)
    app.cli.add_command(init_db_command)