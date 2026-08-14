-- Import this file via phpMyAdmin (XAMPP) or:
--   mysql -u root -p < schema.sql
CREATE DATABASE IF NOT EXISTS ecommerce_crm CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ecommerce_crm;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  address VARCHAR(255) DEFAULT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  category VARCHAR(100) DEFAULT 'General',
  image_url VARCHAR(500) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_product (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status ENUM('pending','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  shipping_name VARCHAR(150),
  shipping_address VARCHAR(255),
  shipping_phone VARCHAR(30),
  payment_method VARCHAR(50) DEFAULT 'cod',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(200) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  subject VARCHAR(200) NOT NULL,
  status ENUM('open','in_progress','closed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ticket_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  sender_role ENUM('customer','admin') NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed an admin account: email admin@shop.com / password Admin123!
-- (password_hash below corresponds to "Admin123!" hashed with bcrypt, cost 10)
INSERT INTO users (name, email, password_hash, role)
SELECT 'Store Admin', 'admin@shop.com', '$2a$10$YfKe1RxUeuOLqE1G6f6nMuKZ6zjfjyzz3vXW6rM8KcQxjM2Nq0h4S', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@shop.com');

INSERT INTO products (name, description, price, stock, category, image_url) VALUES
('Wireless Mouse', 'Ergonomic wireless mouse with USB receiver.', 19.99, 120, 'Electronics', 'https://picsum.photos/seed/mouse/400/300'),
('Mechanical Keyboard', 'RGB backlit mechanical keyboard, blue switches.', 59.99, 60, 'Electronics', 'https://picsum.photos/seed/keyboard/400/300'),
('Canvas Backpack', 'Durable canvas backpack for daily use.', 34.50, 80, 'Bags', 'https://picsum.photos/seed/backpack/400/300'),
('Stainless Water Bottle', 'Insulated water bottle, 750ml.', 14.00, 200, 'Home', 'https://picsum.photos/seed/bottle/400/300'),
('Running Shoes', 'Lightweight breathable running shoes.', 49.99, 5, 'Footwear', 'https://picsum.photos/seed/shoes/400/300')
ON DUPLICATE KEY UPDATE name = VALUES(name);
