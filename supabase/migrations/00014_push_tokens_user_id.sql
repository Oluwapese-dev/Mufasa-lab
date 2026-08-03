-- Migration: Add user_id to push_tokens

ALTER TABLE push_tokens 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create an index for faster lookups
CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id 
ON push_tokens(user_id);
