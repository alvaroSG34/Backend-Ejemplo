-- Migration: Remove qr_token column from boletas table
-- Date: 2026-02-10
-- Reason: qr_token is no longer needed with encrypted boleta system
--         The boleta.id is sufficient as unique identifier

-- Step 1: Remove unique constraint on qr_token (if exists)
ALTER TABLE boletas DROP CONSTRAINT IF EXISTS boletas_qr_token_key;

-- Step 2: Drop qr_token column
ALTER TABLE boletas DROP COLUMN IF EXISTS qr_token;
