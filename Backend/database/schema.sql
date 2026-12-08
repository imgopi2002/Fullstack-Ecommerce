-- Optional: create the MySQL database and a dedicated user by hand
-- (e.g. in phpMyAdmin or the mysql CLI). Tables are created by
-- `php artisan migrate`, not by this file.

CREATE DATABASE IF NOT EXISTS woocommerce
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Uncomment to use a dedicated user instead of root, then set
-- DB_USERNAME / DB_PASSWORD in Backend/.env accordingly.
-- CREATE USER IF NOT EXISTS 'catalogue'@'localhost' IDENTIFIED BY 'secret';
-- GRANT ALL PRIVILEGES ON woocommerce.* TO 'catalogue'@'localhost';
-- FLUSH PRIVILEGES;
