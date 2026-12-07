package com.reseacess.api.vehicle;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.Locale;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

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
        return jdbcTemplate.query(
                SELECT_COLUMNS + " WHERE available = TRUE ORDER BY featured DESC, year_of_manufacture DESC, id",
                this::mapVehicle
        );
    }

    public Optional<Vehicle> findAvailableById(String id) {
        List<Vehicle> matches = jdbcTemplate.query(
                SELECT_COLUMNS + " WHERE id = ? AND available = TRUE",
                this::mapVehicle,
                id
        );
        return matches.stream().findFirst();
    }

    public Vehicle create(CreateVehicleRequest request) {
        String id = "RA-" + UUID.randomUUID().toString().replace("-", "")
                .substring(0, 8).toUpperCase(Locale.ROOT);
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
                request.image().trim(),
                request.tag().trim(),
                request.color().trim(),
                request.engine().trim(),
                request.featured(),
                request.description().trim()
        );
        return findAvailableById(id).orElseThrow(() -> new IllegalStateException("Le véhicule créé est introuvable."));
    }

    private Vehicle mapVehicle(ResultSet resultSet, int rowNumber) throws SQLException {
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
                resultSet.getString("image_url"),
                resultSet.getString("tag"),
                resultSet.getString("color"),
                resultSet.getString("engine"),
                resultSet.getBoolean("featured"),
                resultSet.getString("description")
        );
    }
}
