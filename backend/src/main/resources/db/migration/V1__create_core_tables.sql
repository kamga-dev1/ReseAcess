CREATE TABLE vehicles (
    id VARCHAR(24) NOT NULL,
    brand VARCHAR(80) NOT NULL,
    model VARCHAR(120) NOT NULL,
    year_of_manufacture SMALLINT UNSIGNED NOT NULL,
    mileage INT UNSIGNED NOT NULL DEFAULT 0,
    fuel VARCHAR(32) NOT NULL,
    transmission VARCHAR(32) NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    city VARCHAR(120) NOT NULL,
    image_url VARCHAR(2048) NOT NULL,
    tag VARCHAR(80) NOT NULL,
    color VARCHAR(80) NOT NULL,
    engine VARCHAR(40) NOT NULL,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    description TEXT NOT NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_vehicles_available_featured (available, featured)
) ENGINE=InnoDB;

CREATE TABLE purchase_orders (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    order_number VARCHAR(20) NOT NULL,
    vehicle_id VARCHAR(24) NOT NULL,
    vehicle_label VARCHAR(200) NOT NULL,
    customer_name VARCHAR(120) NOT NULL,
    customer_email VARCHAR(254) NOT NULL,
    customer_phone VARCHAR(32) NOT NULL,
    destination_country VARCHAR(64) NOT NULL,
    destination_city VARCHAR(120) NULL,
    note TEXT NULL,
    vehicle_price DECIMAL(12, 2) NOT NULL,
    currency CHAR(3) NOT NULL DEFAULT 'EUR',
    status VARCHAR(32) NOT NULL DEFAULT 'DEMANDE_INITIALE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_purchase_orders_order_number (order_number),
    INDEX idx_purchase_orders_tracking (order_number, customer_email),
    INDEX idx_purchase_orders_status_created (status, created_at),
    CONSTRAINT fk_purchase_orders_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;
