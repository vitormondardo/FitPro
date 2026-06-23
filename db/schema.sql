-- ─────────────────────────────────────────────────────────────
--  FitPro — SaaS Schema (multi-tenant)
--  Run in PgAdmin 4 Query Tool against the "fitpro" database
--  Requires PostgreSQL 13+
-- ─────────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ─────────────────────────────────────────────────────────────
--  USERS  (Physical Education professionals — tenants)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(254) NOT NULL,                           -- always stored lowercased
    password_hash   VARCHAR(255) NOT NULL,                           -- bcrypt
    full_name       VARCHAR(150) NOT NULL,
    cref            VARCHAR(20),                                     -- CREF — professional id
    role            VARCHAR(20)  NOT NULL DEFAULT 'trainer'
                    CHECK (role IN ('trainer','admin')),
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT users_email_unique UNIQUE (email)
);

-- ─────────────────────────────────────────────────────────────
--  REFRESH TOKENS  (JWT rotation + revocation)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash   VARCHAR(255) NOT NULL UNIQUE,         -- SHA-256 of the raw token
    user_agent   TEXT,
    ip_address   INET,
    expires_at   TIMESTAMPTZ NOT NULL,
    revoked_at   TIMESTAMPTZ,
    replaced_by  UUID REFERENCES refresh_tokens(id),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id     ON refresh_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at  ON refresh_tokens (expires_at);

-- ─────────────────────────────────────────────────────────────
--  STUDENTS  (alunos) — owned by a trainer
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name          VARCHAR(150) NOT NULL,
    age           SMALLINT     NOT NULL CHECK (age > 0 AND age < 120),
    goal          TEXT         NOT NULL,
    phone         VARCHAR(20),
    email         VARCHAR(254),
    password_hash VARCHAR(255),                                       -- bcrypt; every student has login credentials, set by the trainer
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT students_email_unique UNIQUE (email)
);

CREATE INDEX IF NOT EXISTS idx_students_owner_id ON students (owner_id);

-- Migration for databases created before blog access existed
ALTER TABLE students ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'students_email_unique') THEN
        ALTER TABLE students ADD CONSTRAINT students_email_unique UNIQUE (email);
    END IF;
END $$;

-- ─────────────────────────────────────────────────────────────
--  EXERCISES — library scoped per trainer
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS exercises (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name          VARCHAR(150) NOT NULL,
    muscle_group  VARCHAR(100) NOT NULL,
    description   TEXT,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (owner_id, name)
);

CREATE INDEX IF NOT EXISTS idx_exercises_owner_id ON exercises (owner_id);

-- ─────────────────────────────────────────────────────────────
--  STUDENT EVOLUTION NOTES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS student_notes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    owner_id    UUID NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    note_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    text        TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_notes_student_id ON student_notes (student_id);
CREATE INDEX IF NOT EXISTS idx_student_notes_owner_id   ON student_notes (owner_id);

-- ─────────────────────────────────────────────────────────────
--  WORKOUTS (treinos)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workouts (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id    UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    owner_id      UUID NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    name          VARCHAR(200) NOT NULL,
    workout_date  DATE         NOT NULL DEFAULT CURRENT_DATE,
    notes         TEXT,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workouts_student_id ON workouts (student_id);
CREATE INDEX IF NOT EXISTS idx_workouts_owner_id   ON workouts (owner_id);

-- ─────────────────────────────────────────────────────────────
--  WORKOUT ITEMS — exercises inside a workout
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS workout_items (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_id   UUID     NOT NULL REFERENCES workouts(id)  ON DELETE CASCADE,
    exercise_id  UUID     NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    sets         SMALLINT NOT NULL CHECK (sets > 0 AND sets < 100),
    reps         SMALLINT NOT NULL CHECK (reps > 0 AND reps < 1000),
    rest_seconds SMALLINT,
    position     SMALLINT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_workout_items_workout_id  ON workout_items (workout_id);
CREATE INDEX IF NOT EXISTS idx_workout_items_exercise_id ON workout_items (exercise_id);

-- ─────────────────────────────────────────────────────────────
--  STUDENT REFRESH TOKENS  (JWT rotation + revocation for student sessions)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS student_refresh_tokens (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id   UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    token_hash   VARCHAR(255) NOT NULL UNIQUE,
    user_agent   TEXT,
    ip_address   INET,
    expires_at   TIMESTAMPTZ NOT NULL,
    revoked_at   TIMESTAMPTZ,
    replaced_by  UUID REFERENCES student_refresh_tokens(id),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_refresh_tokens_student_id ON student_refresh_tokens (student_id);
CREATE INDEX IF NOT EXISTS idx_student_refresh_tokens_expires_at ON student_refresh_tokens (expires_at);

-- ─────────────────────────────────────────────────────────────
--  STUDENT POSTS  (blog — alunos publicam fotos dos exercícios)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS student_posts (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id    UUID NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    caption     TEXT,
    photo_data  TEXT         NOT NULL,                 -- base64-encoded image
    photo_mime  VARCHAR(50)  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_posts_owner_id   ON student_posts (owner_id);
CREATE INDEX IF NOT EXISTS idx_student_posts_student_id ON student_posts (student_id);

-- ─────────────────────────────────────────────────────────────
--  TRIGGER — auto-update updated_at
-- ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated     ON users;
DROP TRIGGER IF EXISTS trg_students_updated  ON students;
DROP TRIGGER IF EXISTS trg_exercises_updated ON exercises;

CREATE TRIGGER trg_users_updated
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_students_updated
    BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_exercises_updated
    BEFORE UPDATE ON exercises
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
