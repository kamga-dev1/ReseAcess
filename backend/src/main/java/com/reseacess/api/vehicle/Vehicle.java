package com.reseacess.api.vehicle;

import java.math.BigDecimal;

public record Vehicle(
        String id,
        String brand,
        String model,
        int year,
        int mileage,
        String fuel,
        String transmission,
        BigDecimal price,
        String city,
        String image,
        String tag,
        String color,
        String engine,
        boolean featured,
        String description
) {
}
