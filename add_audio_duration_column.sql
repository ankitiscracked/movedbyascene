-- Add audio_duration column to thoughts table
ALTER TABLE thoughts ADD COLUMN audio_duration DECIMAL(5,2);

-- Add comment to describe the column
COMMENT ON COLUMN thoughts.audio_duration IS 'Duration of audio file in seconds (max 2.5 minutes = 150 seconds)';