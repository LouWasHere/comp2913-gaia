import datetime
import os
import xml.etree.ElementTree as ET
import math


# Function to return whether or not a user has uploaded a track
def user_has_tracks(con, cur, user_id):
    cur.execute("""SELECT COUNT(*) FROM tracks WHERE user_id = ?""", (user_id,))
    return cur.fetchone()[0] > 0


# Function to get the most recent tracks for a user
def get_recent_tracks(cur, user_id):
    cur.execute(
        """
                SELECT track_number
                FROM tracks
                WHERE user_id = ?
                ORDER BY upload_date DESC
                LIMIT 5
            """,
        (user_id,),
    )
    return cur.fetchall()


# Function to get information about a specific track
def get_track_info(cur, user_id, track_number):
    cur.execute(
        """
        SELECT file_name, name
        FROM tracks
        WHERE user_id = ? AND track_number = ?
        """,
        (user_id, track_number),
    )
    return cur.fetchone()


# Function to load track points from a GPX file into the database
def load_track_points(conn, cur, gpx_location, user_id, track_number, track_name):
    # Parse the GPX file
    tree = ET.parse(gpx_location)
    root = tree.getroot()

    # Namespace dictionary to find the elements
    namespaces = {
        "gpx": "http://www.topografix.com/GPX/1/1",
        "gpxx": "http://www.garmin.com/xmlschemas/GpxExtensions/v3",
    }

    # Find the tracks
    tracks = root.findall("gpx:trk", namespaces=namespaces)

    for track in tracks:
        # Check if track is one we are searching for
        name = track.find("gpx:name", namespaces=namespaces).text
        # If the track name matches the one we are looking for, get the track points
        if name == track_name:
            metadata_time_element = root.find(
                "gpx:metadata/gpx:time", namespaces=namespaces
            )
            track_time = (
                metadata_time_element.text
                if metadata_time_element is not None
                else None
            )
            latitudes = []
            longitudes = []
            elevations = []
            times = []

            # Get the track points
            for trkpt in track.iterfind(".//gpx:trkpt", namespaces=namespaces):
                latitudes.append(trkpt.get("lat"))
                longitudes.append(trkpt.get("lon"))
                elevations.append(trkpt.find("gpx:ele", namespaces=namespaces).text)
                time = trkpt.find("gpx:time", namespaces=namespaces)
                times.append(time.text if time is not None else track_time)

            # Insert the track points into the database
            for i in range(len(latitudes)):
                cur.execute(
                    """INSERT INTO points VALUES (?, ?, ?, ?, ?, ?)""",
                    (
                        latitudes[i],
                        longitudes[i],
                        elevations[i],
                        times[i],
                        track_number,
                        user_id,
                    ),
                )

    conn.commit()


# Function to log in a user.
def login(conn, cur, user_id):
    # Delete all points from the "points" table in case any are left over from a previous session.
    cur.execute("DELETE FROM points")
    conn.commit()
    # print("All points cleared.")

    recent_tracks = get_recent_tracks(cur, user_id)

    print("Loading", len(recent_tracks), "tracks for user", user_id)

    track_info = []

    # For each track, get the file_location and track_name
    for track in recent_tracks:
        info = get_track_info(cur, user_id, track[0])
        track_info.append((info[0], info[1], track[0]))  # Store in a tuple

    # Load the track points for each track
    for track in track_info:
        load_track_points(conn, cur, track[0], user_id, track[2], track[1])

    # print("Recent tracks loaded.")


# Function to query a track
def query_track_alt(conn, cur, user_id, track_number):
    print("All tracks loaded by user:")

    cur.execute(
        """SELECT track_number, name FROM tracks WHERE user_id = ? ORDER BY track_number""",
        (user_id,),
    )

    user_tracks = cur.fetchall()

    for track in user_tracks:
        print(track[1], ":", track[0])

    # Get the track number from the user
    # track_number = input("Enter the track number: ")

    # See if track has already been loaded
    cur.execute(
        """SELECT COUNT(*) FROM points WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )

    if cur.fetchone()[0] > 0:
        print("Track already loaded.")
    else:
        # Delete the least recently uploaded track points if there are already 5 sets of track points
        cur.execute("""SELECT COUNT(*) FROM points WHERE user_id = ?""", (user_id,))
        num_points = cur.fetchone()[0]

        if num_points >= 5:
            print("Deleting the least recently uploaded track points.")
            cur.execute(
                """
                        DELETE FROM points
                        WHERE track_number = (
                            SELECT t.track_number
                            FROM tracks t
                            JOIN points p ON t.track_number = p.track_number
                            WHERE t.user_id = ?
                            ORDER BY t.upload_date ASC
                            LIMIT 1
                        )
                    """,
                (user_id,),
            )
            conn.commit()

        # Get the file_location and track_name
        info = get_track_info(cur, user_id, track_number)

        # Check if tracks are found
        if info:
            # Load the track points
            load_track_points(conn, cur, info[0], user_id, track_number, info[1])
        else:
            print("Track not found.")
            return 0

        # Update the access date for the track being loaded
        cur.execute(
            """UPDATE tracks SET upload_date = ? WHERE user_id = ? AND track_number = ?""",
            (datetime.datetime.now().isoformat(), user_id, track_number),
        )

        conn.commit()

        print("Track", track_number, "loaded.")

    # Query to fetch the altitudes of the track
    cur.execute(
        """SELECT ele FROM points WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    altitudes = [row[0] for row in cur.fetchall()]

    # Return the array of altitudes
    return altitudes


def query_track_distance(conn, cur, user_id, track_number):
    cur.execute(
        """SELECT lat, lon FROM points WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    points = cur.fetchall()

    # Calculate the distance
    distance = 0
    for i in range(1, len(points)):
        lat1 = float(points[i - 1][0])
        lon1 = float(points[i - 1][1])
        lat2 = float(points[i][0])
        lon2 = float(points[i][1])

        # Convert latitude and longitude from degrees to radians
        lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])

        # Calculate the distance
        dlon = lon2 - lon1
        dlat = lat2 - lat1
        a = (
            math.sin(dlat / 2) ** 2
            + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
        )
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        distance += 6371 * 1000 * c  # radius of Earth in meters

    # Convert distance to kilometers and meters
    kilometers, meters = divmod(distance, 1000)

    # Format the distance string
    if kilometers > 0:
        distance_str = f"{int(kilometers)} km, {int(meters)} m"
    else:
        distance_str = f"{int(meters)} m"

    return distance_str


def query_track_duration(conn, cur, user_id, track_number):
    cur.execute(
        """SELECT time FROM points WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    times = cur.fetchall()

    # Calculate the duration
    total_seconds = (
        datetime.datetime.strptime(times[-1][0], "%Y-%m-%dT%H:%M:%SZ")
        - datetime.datetime.strptime(times[0][0], "%Y-%m-%dT%H:%M:%SZ")
    ).total_seconds()

    hours, remainder = divmod(total_seconds, 3600)
    minutes, seconds = divmod(remainder, 60)

    duration = f"{int(hours)} hours {int(minutes)} minutes {int(seconds)} seconds"

    return duration


def suffix(d):
    return "th" if 11 <= d <= 13 else {1: "st", 2: "nd", 3: "rd"}.get(d % 10, "th")


def custom_strftime(format, t):
    return t.strftime(format).replace("{S}", str(t.day) + suffix(t.day))


def query_track_day(conn, cur, user_id, track_number):
    cur.execute(
        """SELECT time FROM points WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    times = cur.fetchall()

    # Get the day that the track was recorded
    date = datetime.datetime.strptime(times[0][0], "%Y-%m-%dT%H:%M:%SZ")
    formatted_date = custom_strftime("%A, {S} %B %Y", date)

    return formatted_date


def query_track_path(conn, cur, user_id, track_number):
    cur.execute(
        """SELECT track_number, name FROM tracks WHERE user_id = ? ORDER BY track_number""",
        (user_id,),
    )

    user_tracks = cur.fetchall()

    # See if track has already been loaded
    cur.execute(
        """SELECT COUNT(*) FROM points WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )

    if cur.fetchone()[0] <= 0:
        # Delete the least recently uploaded track points if there are already 5 sets of track points
        cur.execute("""SELECT COUNT(*) FROM points WHERE user_id = ?""", (user_id,))
        num_points = cur.fetchone()[0]

        if num_points >= 5:
            cur.execute(
                """
                        DELETE FROM points
                        WHERE track_number = (
                            SELECT t.track_number
                            FROM tracks t
                            JOIN points p ON t.track_number = p.track_number
                            WHERE t.user_id = ?
                            ORDER BY t.upload_date ASC
                            LIMIT 1
                        )
                    """,
                (user_id,),
            )
            conn.commit()

        # Get the file_location and track_name
        info = get_track_info(cur, user_id, track_number)

        # Check if tracks are found
        if info:
            # Load the track points
            load_track_points(conn, cur, info[0], user_id, track_number, info[1])
        else:
            return 0

    # Update the access date for the track being loaded
    cur.execute(
        """UPDATE tracks SET upload_date = ? WHERE user_id = ? AND track_number = ?""",
        (datetime.datetime.now().isoformat(), user_id, track_number),
    )

    conn.commit()

    # Query to fetch the file name of the requested track only
    cur.execute(
        """SELECT file_name FROM tracks WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    file_name = cur.fetchone()[0]

    # Return the file location
    return file_name


def rename_gpx_track(conn, cur, user_id, track_number, new_name):
    # Get the old track name and file location from the database
    file_location, old_name = get_track_info(cur, user_id, track_number)

    # Open the file and locate where the track name is
    with open(file_location, "r") as file:
        content = file.read()
        updated_content = content.replace(old_name, new_name)

    # Replace the old name with the new name in the file
    with open(file_location, "w") as file:
        file.write(updated_content)

    # Update the track name in the database
    cur.execute(
        """UPDATE tracks SET name = ? WHERE user_id = ? AND track_number = ?""",
        (new_name, user_id, track_number),
    )
    conn.commit()

    return 1


def query_user_tracks(conn, cur, user_id):
    cur.execute(
        """SELECT track_number, name, user_id FROM tracks WHERE user_id = ? ORDER BY track_number""",
        (user_id,),
    )

    user_tracks = cur.fetchall()

    return user_tracks


def query_track_colour(conn, cur, user_id, track_number):
    cur.execute(
        """SELECT display_colour FROM tracks WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    display_color = cur.fetchone()[0]

    return display_color


def query_last_track(conn, cur, user_id):
    cur.execute(
        """SELECT track_number FROM tracks WHERE user_id = ? ORDER BY upload_date DESC LIMIT 1""",
        (user_id,),
    )
    last_track = cur.fetchone()[0]

    return last_track


def query_track_name(conn, cur, user_id, track_number):
    cur.execute(
        """SELECT name FROM tracks WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    track_name = cur.fetchone()[0]

    return track_name


def delete_gpx_track(conn, cur, user_id, track_number):
    # Get the file_name from the database
    cur.execute(
        """SELECT file_name FROM tracks WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    file_name = cur.fetchone()[0]

    # Delete the track from the database
    cur.execute(
        """DELETE FROM tracks WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    conn.commit()

    cur.execute(
        """DELETE FROM points WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    conn.commit()

    # Check if there are any other tracks with the same file_name
    cur.execute("""SELECT COUNT(*) FROM tracks WHERE file_name = ?""", (file_name,))
    num_tracks_with_same_file = cur.fetchone()[0]

    # If there are no other tracks with the same file_name, delete the file
    if num_tracks_with_same_file == 0:
        os.remove(file_name)

    return 1


def get_file_name(conn, cur, user_id, track_number):
    cur.execute(
        """SELECT file_name FROM tracks WHERE user_id = ? AND track_number = ?""",
        (user_id, track_number),
    )
    file_name = cur.fetchone()[0]

    return file_name
