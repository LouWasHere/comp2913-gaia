-- Drop table to avoid conflicts (remove for final version)
DROP TABLE IF EXISTS user_table;
DROP TABLE IF EXISTS friends_table;
DROP TABLE IF EXISTS groups_table;

CREATE TABLE user_table(
    -- Primary key which is a string version of UUID
    user_id TEXT PRIMARY KEY,

    -- Following fields use TEXT data type rather than VARCHAR as VARCHAR limit is ignored in SQLite
    email TEXT NOT NULL,
    username TEXT NOT NULL,
    [password] TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    is_manager BOOLEAN DEFAULT 0,

    membership_type INT DEFAULT 0,
    subscription_id TEXT,
    subscription_start_date TEXT
);

CREATE TABLE friends_table(

    user_id_1 TEXT NOT NULL,
    user_id_2 TEXT NOT NULL,

    -- Could be used to display when friendship was created
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Composite key for the friendship
    PRIMARY KEY (user_id_1, user_id_2)

);

CREATE TABLE groups_table(
    group_id TEXT PRIMARY KEY,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id_list TEXT NOT NULL
);
