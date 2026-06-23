-- ─────────────────────────────────────────────────────────────
--  FitPro Seed Data
--  Run AFTER schema.sql
--  Demo user — email: demo@fitpro.app  password: Demo@1234
--  (hash below is bcrypt of "Demo@1234" with cost 12)
-- ─────────────────────────────────────────────────────────────

INSERT INTO users (id, email, password_hash, full_name, cref, role)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'demo@fitpro.app',
    '$2b$12$KbQJ4hQAYjHpW2VjW7tJYueGzSGQ5XEPiQ1J6kQwQNqz1TI3lDz/G',
    'Personal Demo',
    '000000-G/SP',
    'trainer'
) ON CONFLICT (email) DO NOTHING;

-- Exercises for demo user
INSERT INTO exercises (owner_id, name, muscle_group) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Agachamento', 'Quadríceps'),
    ('11111111-1111-1111-1111-111111111111', 'Supino',      'Peitoral'),
    ('11111111-1111-1111-1111-111111111111', 'Remada',      'Costas'),
    ('11111111-1111-1111-1111-111111111111', 'Prancha',     'Core')
ON CONFLICT (owner_id, name) DO NOTHING;

-- Students for demo user
-- Login: ana.martins@fitpro.app / bruno.lima@fitpro.app — password: Aluno@123
-- (hash below is bcrypt of "Aluno@123" with cost 12)
INSERT INTO students (owner_id, name, age, goal, email, password_hash) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Ana Martins', 28, 'Hipertrofia',     'ana.martins@fitpro.app', '$2b$12$JHMHDoPkUexBtF5SZTDG2OIA9.ltLWZPB60Xl0opsFGl3KC.KZdBG'),
    ('11111111-1111-1111-1111-111111111111', 'Bruno Lima',  35, 'Emagrecimento',   'bruno.lima@fitpro.app',  '$2b$12$JHMHDoPkUexBtF5SZTDG2OIA9.ltLWZPB60Xl0opsFGl3KC.KZdBG')
ON CONFLICT DO NOTHING;
