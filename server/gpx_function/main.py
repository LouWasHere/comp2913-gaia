# Import necessary modules
import upload_gpx
import query_gpx
import sqlite3

# Define the location of the database
database_location = "trackDB.sqlite"

# Prompt the user to enter their User ID to log in
user_id = input("Enter User ID to log in as:")

# Initialize the database connection and cursor
con = sqlite3.connect(database_location)
cur = con.cursor()
print("Database opened.")

# Log in the user
query_gpx.login(con, cur, user_id)
print("Logged in. Welcome to GAIA.")

# Main loop
while(1):
    # Display the options to the user
    print("Please select an option:")
    print("1. Upload GPX_1 file")
    print("2. Upload GPX_2 file")
    print("3. Query altitudes for track ID 1")
    print("4. Exit")

    # Get the user's choice
    option = input("Enter the option number: ")

    # Perform the chosen action
    if option == "1":
        # Option 1: Upload a GPX file
        upload_gpx.upload_track(con, cur, user_id, "test_1.gpx")
    elif option == "2":
        # Option 2: Upload a GPX file 2
        upload_gpx.upload_track(con, cur, user_id, "test_2.gpx")
    elif option == "3":
        # Option 3: Query a GPX file
        altitudes = query_gpx.query_track_alt(con, cur, user_id, 1)
        print(altitudes)
    elif option == "4":
        # Option 4: Exit the program
        print("Goodbye.")
        # Before exiting, delete all points from the "points" table
        cur.execute("DELETE FROM points")
        con.commit()
        exit(0)