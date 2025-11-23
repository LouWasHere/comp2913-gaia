DROP TABLE IF EXISTS points;
DROP TABLE IF EXISTS tracks;

CREATE TABLE tracks (
    name           TEXT    NOT NULL,
    [track_number] INTEGER,
    [user_id]      INTEGER,
    [file_name]    TEXT,
    [upload_date]  TEXT,
    [display_colour] TEXT,
    PRIMARY KEY (
        [track_number],
        [user_id]
    )
);

CREATE TABLE points (
    lat            TEXT    NOT NULL,
    lon            TEXT    NOT NULL,
    ele            INTEGER,
    time           TEXT,
    [track_number] INTEGER,
    [user_id]      INTEGER,
    FOREIGN KEY (
        [track_number],
        [user_id]
    )
    REFERENCES tracks ([track_number],
    [user_id]) 
);
