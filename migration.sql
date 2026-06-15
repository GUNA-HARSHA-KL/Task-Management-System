-- 1. Ensure role column exists and is of type INTEGER
-- If the column exists as a string (from previous entity mapping), this gracefully converts it.
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='role' AND data_type='character varying') THEN
        ALTER TABLE users ALTER COLUMN role TYPE INTEGER USING CASE WHEN role::text = 'ADMIN' THEN 2 WHEN role::text = 'USER' THEN 1 ELSE 1 END;
    ELSE
        ALTER TABLE users ADD COLUMN IF NOT EXISTS role INTEGER DEFAULT 1;
    END IF;
END $$;

-- 2. Set default role=1 for newly registered users
ALTER TABLE users ALTER COLUMN role SET DEFAULT 1;

-- 3. Set admin account role to 2
UPDATE users SET role = 2 WHERE username='admin';

-- 4. Set all other users role to 1
UPDATE users SET role = 1 WHERE username <> 'admin';

-- 5. Add NOT NULL constraint to role
ALTER TABLE users ALTER COLUMN role SET NOT NULL;
