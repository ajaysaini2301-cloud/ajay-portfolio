-- Apply to the existing PostgreSQL database before deploying the updated API.
ALTER TABLE contact_messages
    ADD COLUMN IF NOT EXISTS category VARCHAR(200),
    ADD COLUMN IF NOT EXISTS solution VARCHAR(160),
    ADD COLUMN IF NOT EXISTS phone VARCHAR(32),
    ADD COLUMN IF NOT EXISTS business_name VARCHAR(160),
    ADD COLUMN IF NOT EXISTS project_budget VARCHAR(100),
    ADD COLUMN IF NOT EXISTS preferred_contact_method VARCHAR(20) NOT NULL DEFAULT 'Email';
