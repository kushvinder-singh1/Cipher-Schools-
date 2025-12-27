-- PostgreSQL Setup Script for CipherSQLStudio
-- Run this script to create sample tables and data

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
    id INT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    created_at DATE
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    order_id INT PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date DATE NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Insert sample data for customers
INSERT INTO customers (id, name, email, created_at) VALUES
(1, 'John Doe', 'john@example.com', '2024-01-01'),
(2, 'Jane Smith', 'jane@example.com', '2024-01-02'),
(3, 'Bob Johnson', 'bob@example.com', '2024-01-03'),
(4, 'Alice Williams', 'alice@example.com', '2023-12-15'),
(5, 'Charlie Brown', 'charlie@example.com', '2024-01-10')
ON CONFLICT (id) DO NOTHING;

-- Insert sample data for orders
INSERT INTO orders (order_id, customer_id, order_date, total_amount) VALUES
(101, 1, '2024-01-15', 299.99),
(102, 2, '2024-01-16', 149.50),
(103, 1, '2024-01-17', 89.99),
(104, 3, '2024-01-18', 199.99),
(105, 2, '2024-01-19', 79.50)
ON CONFLICT (order_id) DO NOTHING;

-- Verify data
SELECT 'Customers:' as info;
SELECT * FROM customers;

SELECT 'Orders:' as info;
SELECT * FROM orders;

