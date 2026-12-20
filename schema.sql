CREATE TABLE IF NOT EXISTS trips (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS participants (
  id SERIAL PRIMARY KEY,
  trip_id INT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  trip_id INT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  paid_by INT NOT NULL REFERENCES participants(id),
  total_paise INT NOT NULL CHECK (total_paise > 0),
  split_type TEXT NOT NULL CHECK (split_type IN ('equal','subset','itemized')),
  items JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS expense_shares (
  id SERIAL PRIMARY KEY,
  expense_id INT NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  participant_id INT NOT NULL REFERENCES participants(id),
  share_paise INT NOT NULL CHECK (share_paise >= 0)
);

CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  trip_id INT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  from_id INT NOT NULL REFERENCES participants(id),
  to_id INT NOT NULL REFERENCES participants(id),
  amount_paise INT NOT NULL CHECK (amount_paise > 0),
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE participants ADD COLUMN IF NOT EXISTS upi_id TEXT;
