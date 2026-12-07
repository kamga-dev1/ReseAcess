package com.reseacess.api.vehicle;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateVehicleRequest(
        @NotBlank @Size(max = 80) String brand,
        @NotBlank @Size(max = 120) String model,
        @Min(1900) @Max(2100) int year,
        @Min(0) int mileage,
        @NotBlank @Size(max = 32) String fuel,
        @NotBlank @Size(max = 32) String transmission,
        @NotNull @DecimalMin("1.00") BigDecimal price,
        @NotBlank @Size(max = 120) String city,
        @NotBlank @Size(max = 2048) String image,
        @Size(max = 5) List<@NotBlank @Size(max = 2048) String> images,
        @NotBlank @Size(max = 80) String tag,
        @NotBlank @Size(max = 80) String color,
        @NotBlank @Size(max = 40) String engine,
        boolean featured,
        @NotBlank @Size(max = 5000) String description
) {
    public List<String> galleryImages() {
        return images == null || images.isEmpty() ? List.of(image) : List.copyOf(images);
    }
}
