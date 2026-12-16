INSERT INTO users (id, name, email, password, created_at, updated_at)
VALUES (
    '20000000-0000-4000-8000-000000000001',
    'testdev',
    'test@kartly.dev',
    'test1234',
    NOW(),
    NOW()
)
ON CONFLICT (email) DO NOTHING;
-- CREATE TABLE users (
--     id          uuid         NOT NULL,
--     name        text         NOT NULL,
--     email       text         NOT NULL,
--     password    text         NOT NULL,
--     created_at  timestamptz  NOT NULL DEFAULT NOW(),
--     updated_at  timestamptz  NOT NULL DEFAULT NOW(),
--     CONSTRAINT pk_users PRIMARY KEY (id),
--     CONSTRAINT uq_users_email UNIQUE (email)
-- );