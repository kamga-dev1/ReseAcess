package com.reseacess.api.vehicle;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.Locale;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public class VehicleRepository {

    private static final String SELECT_COLUMNS = """
            SELECT id, brand, model, year_of_manufacture, mileage, fuel, transmission, price,
                   city, image_url, tag, color, engine, featured, description
            FROM vehicles
            """;

    private final JdbcTemplate jdbcTemplate;

    public VehicleRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Vehicle> findAvailable() {
        List<Vehicle> vehicles = jdbcTemplate.query(
                SELECT_COLUMNS + " WHERE available = TRUE ORDER BY featured DESC, year_of_manufacture DESC, id",
                this::mapVehicle
        );
        return includeGalleryImages(vehicles);
    }

    public Optional<Vehicle> findAvailableById(String id) {
        List<Vehicle> matches = jdbcTemplate.query(
                SELECT_COLUMNS + " WHERE id = ? AND available = TRUE",
                this::mapVehicle,
                id
        );
        return includeGalleryImages(matches).stream().findFirst();
    }

    @Transactional
    public Vehicle create(CreateVehicleRequest request) {
        String id = "RA-" + UUID.randomUUID().toString().replace("-", "")
                .substring(0, 8).toUpperCase(Locale.ROOT);
        List<String> images = request.galleryImages();
        jdbcTemplate.update("""
                INSERT INTO vehicles (
                    id, brand, model, year_of_manufacture, mileage, fuel, transmission, price,
                    city, image_url, tag, color, engine, featured, description
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                id,
                request.brand().trim(),
                request.model().trim(),
                request.year(),
                request.mileage(),
                request.fuel().trim(),
                request.transmission().trim(),
                request.price(),
                request.city().trim(),
                images.get(0).trim(),
                request.tag().trim(),
                request.color().trim(),
                request.engine().trim(),
                request.featured(),
                request.description().trim()
        );
        for (int position = 0; position < images.size(); position++) {
            jdbcTemplate.update(
                    "INSERT INTO vehicle_images (vehicle_id, position, image_url) VALUES (?, ?, ?)",
                    id,
                    position,
                    images.get(position).trim()
            );
        }
        return findAvailableById(id).orElseThrow(() -> new IllegalStateException("Le véhicule créé est introuvable."));
    }

    private List<Vehicle> includeGalleryImages(List<Vehicle> vehicles) {
        if (vehicles.isEmpty()) return vehicles;

        List<String> ids = vehicles.stream().map(Vehicle::id).toList();
        String placeholders = String.join(", ", Collections.nCopies(ids.size(), "?"));
        Map<String, List<String>> galleryByVehicle = jdbcTemplate.query(
                "SELECT vehicle_id, image_url FROM vehicle_images WHERE vehicle_id IN (" + placeholders + ") ORDER BY vehicle_id, position",
                resultSet -> {
                    Map<String, List<String>> gallery = new HashMap<>();
                    while (resultSet.next()) {
                        gallery.computeIfAbsent(resultSet.getString("vehicle_id"), ignored -> new ArrayList<>())
                                .add(resultSet.getString("image_url"));
                    }
                    return gallery;
                },
                ids.toArray()
        );
        return vehicles.stream()
                .map(vehicle -> vehicle.withImages(galleryByVehicle.getOrDefault(vehicle.id(), List.of(vehicle.image()))))
                .toList();
    }

    private Vehicle mapVehicle(ResultSet resultSet, int rowNumber) throws SQLException {
        String image = resultSet.getString("image_url");
        return new Vehicle(
                resultSet.getString("id"),
                resultSet.getString("brand"),
                resultSet.getString("model"),
                resultSet.getInt("year_of_manufacture"),
                resultSet.getInt("mileage"),
                resultSet.getString("fuel"),
                resultSet.getString("transmission"),
                resultSet.getBigDecimal("price"),
                resultSet.getString("city"),
                image,
                resultSet.getString("tag"),
                resultSet.getString("color"),
                resultSet.getString("engine"),
                resultSet.getBoolean("featured"),
                resultSet.getString("description"),
                List.of(image)
        );
    }
}
