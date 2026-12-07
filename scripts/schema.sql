CREATE DATABASE IF NOT EXISTS velvet_keepsake
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE velvet_keepsake;

CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS photos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  url VARCHAR(1024) NOT NULL,
  public_id VARCHAR(512) NULL,
  category ENUM('Candid', 'Destination', 'Portraits', 'Ceremony', 'Reception', 'Details') NOT NULL DEFAULT 'Portraits',
  title VARCHAR(255) NULL,
  alt_text VARCHAR(512) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_photos_public_id (public_id),
  INDEX idx_category_created_at (category, created_at),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inquiries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  wedding_date DATE NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_inquiries_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hero_slides (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  image VARCHAR(1024) NOT NULL,
  place VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hero_stats (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  value INT NOT NULL,
  suffix VARCHAR(16) NOT NULL DEFAULT '',
  label VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS site_settings (
  setting_key VARCHAR(191) PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS locations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(255) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(512) NOT NULL,
  badge VARCHAR(255) NOT NULL,
  highlight VARCHAR(255) NOT NULL,
  image VARCHAR(1024) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  copy TEXT NOT NULL,
  image VARCHAR(1024) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS spotlight (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  couple VARCHAR(255) NOT NULL,
  type VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  image VARCHAR(1024) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS shoot_images (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  spotlight_id INT UNSIGNED NOT NULL,
  image VARCHAR(1024) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_spotlight_id (spotlight_id),
  CONSTRAINT fk_shoot_images_spotlight FOREIGN KEY (spotlight_id)
    REFERENCES spotlight(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS packages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(64) NOT NULL DEFAULT 'Wedding',
  name VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255) NOT NULL DEFAULT '',
  price DECIMAL(12,2) NOT NULL DEFAULT 0,
  badge VARCHAR(64) NOT NULL DEFAULT '',
  features TEXT NOT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_category (category)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS discounts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(64) NULL,
  type ENUM('percent','fixed') NOT NULL DEFAULT 'percent',
  value DECIMAL(12,2) NOT NULL,
  starts_at DATE NULL,
  ends_at DATE NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  package_id INT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_discounts_code (code),
  CONSTRAINT fk_discounts_package FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS email_templates (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  template_key VARCHAR(64) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  body_html MEDIUMTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_email_templates_key (template_key)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS page_blocks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  group_key VARCHAR(32) NOT NULL,
  slot_key VARCHAR(64) NOT NULL,
  eyebrow VARCHAR(255) NOT NULL DEFAULT '',
  title VARCHAR(255) NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  image VARCHAR(1024) NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_page_blocks_slot (slot_key),
  INDEX idx_page_blocks_group (group_key, sort_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS shutter_frames (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category ENUM('Portraits', 'Events', 'Brand') NOT NULL,
  image VARCHAR(1024) NOT NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_shutter_frames_order (sort_order, id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS shutter_services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(32) NOT NULL UNIQUE,
  label VARCHAR(64) NOT NULL,
  copy TEXT NOT NULL,
  image_1 VARCHAR(1024) NOT NULL,
  image_2 VARCHAR(1024) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;


-- Booking MVP (also in migrate-booking.sql)

-- Booking MVP tables (safe to re-run: IF NOT EXISTS)

CREATE TABLE IF NOT EXISTS customers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(64) NOT NULL DEFAULT '',
  google_sub VARCHAR(255) NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_customers_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS package_addons (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  package_id INT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(12,2) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_package_addons_package (package_id, sort_order),
  CONSTRAINT fk_package_addons_package
    FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS availability_blocks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  block_date DATE NOT NULL,
  reason VARCHAR(255) NOT NULL DEFAULT '',
  created_by_admin VARCHAR(255) NOT NULL DEFAULT '',
  block_type ENUM('blocked','tentative') NOT NULL DEFAULT 'blocked',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_availability_blocks_date (block_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bookings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id INT UNSIGNED NOT NULL,
  package_id INT UNSIGNED NOT NULL,
  event_date DATE NOT NULL,
  contact_name VARCHAR(255) NOT NULL DEFAULT '',
  contact_phone VARCHAR(64) NOT NULL DEFAULT '',
  contact_email VARCHAR(255) NOT NULL DEFAULT '',
  event_location VARCHAR(512) NOT NULL DEFAULT '',
  event_city VARCHAR(128) NOT NULL DEFAULT '',
  event_province VARCHAR(128) NOT NULL DEFAULT '',
  event_notes TEXT NOT NULL,
  status ENUM(
    'pending_payment',
    'deposit_paid',
    'confirmed',
    'completed',
    'declined',
    'cancelled'
  ) NOT NULL DEFAULT 'pending_payment',
  package_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  addons_json JSON NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  deposit_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  deposit_percent DECIMAL(5,2) NOT NULL DEFAULT 30.00,
  discount_id INT UNSIGNED NULL,
  discount_label VARCHAR(255) NOT NULL DEFAULT '',
  discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_bookings_customer (customer_id),
  INDEX idx_bookings_event_date (event_date),
  INDEX idx_bookings_status (status),
  CONSTRAINT fk_bookings_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_package
    FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  booking_id INT UNSIGNED NOT NULL,
  provider VARCHAR(32) NOT NULL DEFAULT 'payhere',
  order_id VARCHAR(64) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(8) NOT NULL DEFAULT 'LKR',
  status ENUM('pending', 'success', 'failed', 'cancelled') NOT NULL DEFAULT 'pending',
  payhere_payment_id VARCHAR(128) NULL,
  raw_notify_json JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_payments_order_id (order_id),
  INDEX idx_payments_booking (booking_id),
  CONSTRAINT fk_payments_booking
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO site_settings (setting_key, setting_value) VALUES ('deposit_percent', '30')
ON DUPLICATE KEY UPDATE setting_key = setting_key;

INSERT INTO email_templates (template_key, subject, body_html) VALUES
('welcome', 'Welcome to Velvet Keepsake', '<p>Hi {{name}},</p><p>Your account is ready.</p>'),
('booking_created_customer', 'Booking received', '<p>Hi {{name}},</p><p>Booking #{{bookingId}} for {{eventDate}}.</p>'),
('booking_created_admin', 'New booking', '<p>New booking #{{bookingId}} from {{name}}.</p>'),
('deposit_received', 'Deposit received', '<p>Deposit received for booking #{{bookingId}}.</p>'),
('booking_confirmed', 'Booking confirmed', '<p>Your booking #{{bookingId}} is confirmed.</p>'),
('booking_declined', 'Booking update', '<p>Booking #{{bookingId}} was declined.</p>'),
('balance_paid', 'Balance paid', '<p>Balance paid for booking #{{bookingId}}.</p>'),
('shoot_completed', 'Your shoot is complete', '<p>Hi {{name}},</p><p>Your {{packageName}} shoot on {{eventDate}} (booking #{{bookingId}}) is marked complete.</p><p>{{paymentNote}}</p><p><a href="{{accountUrl}}">View booking</a></p>')
ON DUPLICATE KEY UPDATE template_key = template_key;
