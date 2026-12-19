-- FarmerCart Relational Database Schema (SQLite / PostgreSQL compatible reference)

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(40) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  mobile VARCHAR(15) UNIQUE NOT NULL,
  village VARCHAR(120),
  address TEXT,
  role VARCHAR(20) NOT NULL DEFAULT 'buyer', -- buyer | farmer | admin
  farm_type VARCHAR(120),
  experience_years INT DEFAULT 0,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id BIGINT PRIMARY KEY,
  owner_id VARCHAR(40) REFERENCES users(id),
  category VARCHAR(40) NOT NULL,
  name VARCHAR(180) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  mrp DECIMAL(10, 2),
  rating DECIMAL(3, 1) DEFAULT 4.5,
  review_count INT DEFAULT 0,
  stock_label VARCHAR(60) DEFAULT 'In Stock',
  image_url VARCHAR(255),
  farmer_name VARCHAR(120),
  farmer_mobile VARCHAR(15),
  village VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reviews (
  id VARCHAR(40) PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id VARCHAR(40) NOT NULL REFERENCES users(id),
  author_name VARCHAR(120) NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wishlist (
  user_id VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(20) PRIMARY KEY,
  user_id VARCHAR(40) REFERENCES users(id),
  buyer_name VARCHAR(120) NOT NULL,
  buyer_phone VARCHAR(15) NOT NULL,
  address TEXT NOT NULL,
  city VARCHAR(120),
  pincode VARCHAR(10),
  payment_method VARCHAR(50) NOT NULL,
  coupon_code VARCHAR(30),
  subtotal DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(10, 2) DEFAULT 0,
  delivery_fee DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Ordered',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id VARCHAR(20) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(id),
  product_name VARCHAR(180) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(15),
  message TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'Open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
