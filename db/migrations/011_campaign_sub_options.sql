-- Migration 011: Add sub_options JSON column to campaigns table
ALTER TABLE campaigns
  ADD COLUMN IF NOT EXISTS sub_options LONGTEXT NULL AFTER category;
