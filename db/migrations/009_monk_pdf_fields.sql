-- Migration 009: Add official Monk List PDF fields to students_monks
ALTER TABLE students_monks
  ADD COLUMN IF NOT EXISTS name_dz VARCHAR(200) NULL AFTER monastic_name,
  ADD COLUMN IF NOT EXISTS village VARCHAR(150) NULL AFTER address,
  ADD COLUMN IF NOT EXISTS gewog VARCHAR(150) NULL AFTER village,
  ADD COLUMN IF NOT EXISTS dzongkhag VARCHAR(150) NULL AFTER gewog,
  ADD COLUMN IF NOT EXISTS cid_number VARCHAR(50) NULL AFTER dzongkhag,
  ADD COLUMN IF NOT EXISTS designation VARCHAR(150) NULL AFTER monk_status,
  ADD COLUMN IF NOT EXISTS designation_dz VARCHAR(200) NULL AFTER designation;
