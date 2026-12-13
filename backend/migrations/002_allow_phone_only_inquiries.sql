-- The public inquiry form accepts either an email address or a phone number.
-- Phone inquiries use the existing phone column; no new inquiry table is needed.
ALTER TABLE contact_messages
    ALTER COLUMN email DROP NOT NULL;
