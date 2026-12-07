package com.reseacess.api.order;

import java.math.BigDecimal;
import java.time.Instant;

public record OrderResponse(
        String orderNumber,
        String vehicleId,
        String vehicle,
        String image,
        BigDecimal price,
        OrderStatus status,
        Instant date,
        String city,
        String country
) {
}
