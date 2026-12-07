package com.reseacess.api.order;

import java.util.Locale;
import java.util.List;
import java.util.UUID;

import com.reseacess.api.common.ResourceNotFoundException;
import com.reseacess.api.vehicle.Vehicle;
import com.reseacess.api.vehicle.VehicleRepository;
import org.springframework.stereotype.Service;

@Service
public class OrderService {

    private final VehicleRepository vehicleRepository;
    private final PurchaseOrderRepository orderRepository;

    public OrderService(VehicleRepository vehicleRepository, PurchaseOrderRepository orderRepository) {
        this.vehicleRepository = vehicleRepository;
        this.orderRepository = orderRepository;
    }

    public OrderResponse create(CreateOrderRequest request) {
        Vehicle vehicle = vehicleRepository.findAvailableById(request.vehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Véhicule introuvable ou indisponible."));
        String orderNumber = "RA-" + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .substring(0, 12)
                .toUpperCase(Locale.ROOT);
        return orderRepository.create(orderNumber, request, vehicle);
    }

    public OrderResponse track(String orderNumber, String email) {
        return orderRepository.findForTracking(orderNumber.trim(), email.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Aucune commande ne correspond à ces informations."));
    }

    public List<OrderResponse> findCustomerOrders(String email) {
        return orderRepository.findForCustomer(email);
    }
}
