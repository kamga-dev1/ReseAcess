package com.reseacess.api.vehicle;

import java.math.BigDecimal;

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
        @NotBlank @Size(max = 80) String tag,
        @NotBlank @Size(max = 80) String color,
        @NotBlank @Size(max = 40) String engine,
        boolean featured,
        @NotBlank @Size(max = 5000) String description
) {
}
