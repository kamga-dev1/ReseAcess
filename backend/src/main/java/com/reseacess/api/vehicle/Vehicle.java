package com.reseacess.api.vehicle;

import java.math.BigDecimal;
import java.util.List;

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
        String description,
        List<String> images
) {
    public Vehicle {
        images = images == null || images.isEmpty() ? List.of(image) : List.copyOf(images);
    }

    public Vehicle withImages(List<String> gallery) {
        return new Vehicle(id, brand, model, year, mileage, fuel, transmission, price, city, image,
                tag, color, engine, featured, description, gallery);
    }
}
