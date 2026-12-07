package com.reseacess.api.order;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateOrderRequest(
        @NotBlank @Size(max = 24) String vehicleId,
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 32) String phone,
        @NotBlank @Size(max = 64) String country,
        @Size(max = 120) String city,
        @Size(max = 2000) String note
) {
}
