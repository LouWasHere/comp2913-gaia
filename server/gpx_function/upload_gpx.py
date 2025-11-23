import datetime
import xml.etree.ElementTree as ET
import shutil
import os


# Function that returns the track numbers for a user
def get_track_numbers(cur, user_id):
    cur.execute(
        """
        SELECT DISTINCT track_number
        FROM points
        WHERE user_id = ?
    """,
        (user_id,),
    )
    return [row[0] for row in cur.fetchall()]


# Function that deletes the least recently uploaded track points
def delete_least_recent_tracks(cur, user_id, num_tracks_to_delete):
    print(f"Deleting the {num_tracks_to_delete} least recently uploaded track points.")
    for _ in range(num_tracks_to_delete):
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


# Function that inserts a track into the database
def insert_track(
    cur, track_name, track_number, user_id, file_name, upload_date, display_color
):
    cur.execute(
        """INSERT INTO tracks VALUES (?, ?, ?, ?, ?, ?)""",
        (track_name, track_number, user_id, file_name, upload_date, display_color),
    )


# Function that inserts track points into the database
def insert_points(cur, latitudes, longitudes, elevations, times, track_number, user_id):
    points = zip(
        latitudes,
        longitudes,
        elevations,
        times,
        [track_number] * len(latitudes),
        [user_id] * len(latitudes),
    )
    cur.executemany("""INSERT INTO points VALUES (?, ?, ?, ?, ?, ?)""", points)


# Function that uploads a track to the database and file server
def upload_track(con, cur, user_id, gpx_location):
    tree = ET.parse(gpx_location)
    root = tree.getroot()

    # Namespace dictionary to find the elements
    namespaces = {
        "gpx": "http://www.topografix.com/GPX/1/1",
        "gpxx": "http://www.garmin.com/xmlschemas/GpxExtensions/v3",
    }

    # Find the tracks
    tracks = root.findall("gpx:trk", namespaces=namespaces)

    print("Found", len(tracks), "tracks.")

    # Get the number of tracks already stored for the user
    cur.execute("SELECT COUNT(*) FROM tracks WHERE user_id = ?", (user_id,))
    num_tracks = cur.fetchone()[0]

    print("User has", num_tracks, "tracks stored.")

    # Get the distinct track_numbers from the points table for the user
    track_numbers = get_track_numbers(cur, user_id)

    print("User has", len(track_numbers), "track point sets cached.")

    # If there are more than 5 sets of track points, delete the points for the least recently uploaded track
    # Get the number of tracks in the uploaded file
    num_new_tracks = len(tracks)

    # If adding the new tracks will exceed 5 sets of track points, delete the least recently uploaded track points
    if len(track_numbers) + num_new_tracks > 5:
        num_tracks_to_delete = len(track_numbers) + num_new_tracks - 5
        delete_least_recent_tracks(cur, user_id, num_tracks_to_delete)

    # Increment the trackId
    trackId = num_tracks + 1

    for track in tracks:
        # Get the track information
        track_name = track.find("gpx:name", namespaces=namespaces)
        upload_date = datetime.datetime.now().isoformat()
        metadata_time_element = root.find(
            "gpx:metadata/gpx:time", namespaces=namespaces
        )
        track_time = (
            metadata_time_element.text if metadata_time_element is not None else None
        )

        # Find the DisplayColor element
        display_color_element = track.find(
            ".//gpxx:DisplayColor", namespaces=namespaces
        )

        # Extract the DisplayColor
        display_color = (
            display_color_element.text if display_color_element is not None else None
        )

        if track_name is not None:
            track_name = track_name.text
        else:
            print("Error: No track name found")
            break

        # Use trackId as the track number
        track_number = trackId

        # Increment trackId for the next track
        trackId += 1

        # Initialize arrays for lat, lon, ele, and time
        latitudes = []
        longitudes = []
        elevations = []
        times = []

        # Find the track points and store their data in the arrays
        for trkpt in track.iterfind(".//gpx:trkpt", namespaces=namespaces):
            latitudes.append(trkpt.get("lat"))
            longitudes.append(trkpt.get("lon"))
            elevations.append(trkpt.find("gpx:ele", namespaces=namespaces).text)
            time = trkpt.find("gpx:time", namespaces=namespaces)
            times.append(time.text if time is not None else track_time)

            # Create the /gpx subdirectory if it doesn't exist
            gpx_dir = os.path.join(os.getcwd(), "gpx_function", "gpx")
            os.makedirs(gpx_dir, exist_ok=True)

            # Copy the file to the /gpx subdirectory if it doesn't already exist there
            file_name = os.path.join(gpx_dir, os.path.basename(gpx_location))
            if not os.path.exists(file_name):
                shutil.copy(gpx_location, file_name)

        # Insert the track into the database
        insert_track(
            cur,
            track_name,
            track_number,
            user_id,
            file_name,
            upload_date,
            display_color,
        )

        # Insert the track points into the database
        insert_points(
            cur, latitudes, longitudes, elevations, times, track_number, user_id
        )

    con.commit()
