CREATE TABLE vehicle_images (
    vehicle_id VARCHAR(24) NOT NULL,
    position TINYINT UNSIGNED NOT NULL,
    image_url VARCHAR(2048) NOT NULL,
    PRIMARY KEY (vehicle_id, position),
    CONSTRAINT fk_vehicle_images_vehicle
        FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO vehicle_images (vehicle_id, position, image_url)
SELECT id, 0, image_url
FROM vehicles;
