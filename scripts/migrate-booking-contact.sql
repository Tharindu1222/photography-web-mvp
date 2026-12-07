-- Contact + location details on bookings (idempotent-ish via procedure-free ALTERs)

ALTER TABLE bookings
  ADD COLUMN contact_name VARCHAR(255) NOT NULL DEFAULT '' AFTER event_date,
  ADD COLUMN contact_phone VARCHAR(64) NOT NULL DEFAULT '' AFTER contact_name,
  ADD COLUMN contact_email VARCHAR(255) NOT NULL DEFAULT '' AFTER contact_phone,
  ADD COLUMN event_city VARCHAR(128) NOT NULL DEFAULT '' AFTER event_location,
  ADD COLUMN event_province VARCHAR(128) NOT NULL DEFAULT '' AFTER event_city;
