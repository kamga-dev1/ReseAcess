package com.reseacess.api.order;

import java.math.BigDecimal;
import java.time.Instant;

public record AdminOrderResponse(
        String orderNumber,
        String vehicleId,
        String vehicle,
        String name,
        String email,
        String phone,
        BigDecimal price,
        OrderStatus status,
        Instant date,
        String city,
        String country,
        String note
) {
}
