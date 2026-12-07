package com.reseacess.api.order;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import com.reseacess.api.vehicle.Vehicle;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PurchaseOrderRepository {

    private final JdbcTemplate jdbcTemplate;

    public PurchaseOrderRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public OrderResponse create(String orderNumber, CreateOrderRequest request, Vehicle vehicle) {
        String customerEmail = request.email().trim().toLowerCase(Locale.ROOT);
        jdbcTemplate.update("""
                INSERT INTO purchase_orders (
                    order_number, vehicle_id, vehicle_label, customer_name, customer_email,
                    customer_phone, destination_country, destination_city, note, vehicle_price, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                orderNumber,
                vehicle.id(),
                vehicle.brand() + " " + vehicle.model(),
                request.name().trim(),
                customerEmail,
                request.phone().trim(),
                request.country().trim(),
                blankToNull(request.city()),
                blankToNull(request.note()),
                vehicle.price(),
                OrderStatus.DEMANDE_INITIALE.name()
        );
        return findForTracking(orderNumber, customerEmail)
                .orElseThrow(() -> new IllegalStateException("La demande créée est introuvable."));
    }

    public Optional<OrderResponse> findForTracking(String orderNumber, String email) {
        List<OrderResponse> matches = jdbcTemplate.query("""
                SELECT purchase_orders.order_number, purchase_orders.vehicle_id,
                       purchase_orders.vehicle_label, vehicles.image_url AS vehicle_image,
                       purchase_orders.vehicle_price, purchase_orders.status, purchase_orders.created_at,
                       purchase_orders.destination_city, purchase_orders.destination_country
                FROM purchase_orders
                JOIN vehicles ON vehicles.id = purchase_orders.vehicle_id
                WHERE purchase_orders.order_number = ? AND LOWER(purchase_orders.customer_email) = LOWER(?)
                """,
                this::mapOrder,
                orderNumber,
                email.trim()
        );
        return matches.stream().findFirst();
    }

    public List<OrderResponse> findForCustomer(String email) {
        return jdbcTemplate.query("""
                SELECT purchase_orders.order_number, purchase_orders.vehicle_id,
                       purchase_orders.vehicle_label, vehicles.image_url AS vehicle_image,
                       purchase_orders.vehicle_price, purchase_orders.status, purchase_orders.created_at,
                       purchase_orders.destination_city, purchase_orders.destination_country
                FROM purchase_orders
                JOIN vehicles ON vehicles.id = purchase_orders.vehicle_id
                WHERE LOWER(purchase_orders.customer_email) = LOWER(?)
                ORDER BY purchase_orders.created_at DESC
                """,
                this::mapOrder,
                email.trim()
        );
    }

    public List<AdminOrderResponse> findAllForAdmin() {
        return jdbcTemplate.query("""
                SELECT order_number, vehicle_id, vehicle_label, customer_name, customer_email,
                       customer_phone, vehicle_price, status, created_at, destination_city,
                       destination_country, note
                FROM purchase_orders
                ORDER BY created_at DESC
                """,
                (resultSet, rowNumber) -> new AdminOrderResponse(
                        resultSet.getString("order_number"),
                        resultSet.getString("vehicle_id"),
                        resultSet.getString("vehicle_label"),
                        resultSet.getString("customer_name"),
                        resultSet.getString("customer_email"),
                        resultSet.getString("customer_phone"),
                        resultSet.getBigDecimal("vehicle_price"),
                        OrderStatus.valueOf(resultSet.getString("status")),
                        resultSet.getTimestamp("created_at").toInstant(),
                        resultSet.getString("destination_city"),
                        resultSet.getString("destination_country"),
                        resultSet.getString("note")
                )
        );
    }

    public boolean updateStatus(String orderNumber, OrderStatus status) {
        return jdbcTemplate.update(
                "UPDATE purchase_orders SET status = ? WHERE order_number = ?",
                status.name(),
                orderNumber
        ) == 1;
    }

    private OrderResponse mapOrder(ResultSet resultSet, int rowNumber) throws SQLException {
        return new OrderResponse(
                resultSet.getString("order_number"),
                resultSet.getString("vehicle_id"),
                resultSet.getString("vehicle_label"),
                resultSet.getString("vehicle_image"),
                resultSet.getBigDecimal("vehicle_price"),
                OrderStatus.valueOf(resultSet.getString("status")),
                resultSet.getTimestamp("created_at").toInstant(),
                resultSet.getString("destination_city"),
                resultSet.getString("destination_country")
        );
    }

    private String blankToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }
}
