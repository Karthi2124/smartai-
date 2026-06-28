-- Seed products for smartbuy_ai database
-- You can copy and execute this inside your phpMyAdmin SQL query box for the smartbuy_ai database.

USE smartbuy_ai;

INSERT INTO products (name, category, amazon_price, flipkart_price, croma_price, image) VALUES
('iPhone 16', 'Mobile', 79999, 78499, 80999, 'images/iphone.jpg'),
('MacBook Pro M4', 'Laptop', 145000, 143999, 144500, 'images/macbook.jpg'),
('Samsung Smart TV', 'TV', 49999, 48999, 49500, 'images/tv.jpg'),
('Smart Watch', 'Watch', 5999, 5699, 5899, 'images/watch.jpg');
