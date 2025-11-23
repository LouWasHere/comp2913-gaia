import folium
from gpxplotter import add_segment_to_map, read_gpx_file
import datetime
import sys


def create_map(track_info):
    attr = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    tiles = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    map = folium.Map(
        location=[0, 0], zoom_start=2, tiles=tiles, attr=attr, zoom_control=False
    )
    isTrack = 0

    for i in track_info:
        filename = i["filename"]
        target_track_name = i["track_name"]
        display_color = i["display_color"]

        color = display_color if display_color else "#FF0000"
        line_options = {"color": color, "weight": 5, "opacity": 0.75}

        for track in read_gpx_file(filename):
            # print("Track list: ", file=sys.stderr)
            # print(track["name"], file=sys.stderr)
            # print("Let's look for the track name:" + target_track_name, file=sys.stderr)
            for track_name in track["name"]:
                # print("Track being checked name:" + track_name, file=sys.stderr)
                # Now track_name is a single name, and you can use it in your code
                if track_name == target_track_name:
                    isTrack = 1
                    for _, segment in enumerate(track["segments"]):
                        if segment.get("time") == None:
                            time = []
                            for i in range(len(segment["lat"])):
                                time.append(datetime.datetime.now())
                            segment.update({"time": time})
                        add_segment_to_map(map, segment, line_options=line_options)

    map.save("templates/map.html")

    if isTrack == 0:
        return 0

    return map
