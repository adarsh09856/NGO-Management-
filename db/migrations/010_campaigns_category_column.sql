-- Migration 010: Ensure campaigns table has category column for Admin CRUD
ALTER TABLE campaigns
  ADD COLUMN IF NOT EXISTS category VARCHAR(120) DEFAULT 'Monastic Fund' AFTER currency;
