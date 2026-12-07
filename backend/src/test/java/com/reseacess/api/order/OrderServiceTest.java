package com.reseacess.api.order;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

import com.reseacess.api.common.ResourceNotFoundException;
import com.reseacess.api.vehicle.Vehicle;
import com.reseacess.api.vehicle.VehicleRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private VehicleRepository vehicleRepository;

    @Mock
    private PurchaseOrderRepository orderRepository;

    @InjectMocks
    private OrderService orderService;

    @Test
    void createsOrderForAnAvailableVehicle() {
        CreateOrderRequest request = new CreateOrderRequest(
                "RA-2041",
                "Client Test",
                "client@example.com",
                "+237 612345678",
                "Cameroun",
                "Douala",
                null
        );
        Vehicle vehicle = new Vehicle(
                "RA-2041", "BMW", "X5 xDrive30d", 2020, 68400, "Diesel", "Automatique",
                new BigDecimal("34900.00"), "Varsovie, Pologne", "https://example.com/car.jpg",
                "Sélection", "Noir", "3.0 L", true, "Description", List.of("https://example.com/car.jpg")
        );
        OrderResponse expected = new OrderResponse(
                "RA-123456789ABC", vehicle.id(), "BMW X5 xDrive30d", vehicle.image(), vehicle.price(),
                OrderStatus.DEMANDE_INITIALE, Instant.parse("2026-01-01T00:00:00Z"),
                request.city(), request.country()
        );
        when(vehicleRepository.findAvailableById(request.vehicleId())).thenReturn(Optional.of(vehicle));
        when(orderRepository.create(org.mockito.ArgumentMatchers.anyString(), eq(request), eq(vehicle)))
                .thenReturn(expected);

        OrderResponse actual = orderService.create(request);

        ArgumentCaptor<String> orderNumber = ArgumentCaptor.forClass(String.class);
        verify(orderRepository).create(orderNumber.capture(), eq(request), eq(vehicle));
        assertTrue(Pattern.matches("RA-[A-F0-9]{12}", orderNumber.getValue()));
        assertEquals(expected, actual);
    }

    @Test
    void rejectsOrderForAnUnavailableVehicle() {
        CreateOrderRequest request = new CreateOrderRequest(
                "RA-missing", "Client Test", "client@example.com", "+237 612345678",
                "Cameroun", null, null
        );
        when(vehicleRepository.findAvailableById(request.vehicleId())).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> orderService.create(request));
        verifyNoInteractions(orderRepository);
    }
}
