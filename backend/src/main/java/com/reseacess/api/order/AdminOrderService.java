package com.reseacess.api.order;

import java.util.List;

import com.reseacess.api.common.ResourceNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class AdminOrderService {

    private final PurchaseOrderRepository orderRepository;

    public AdminOrderService(PurchaseOrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public List<AdminOrderResponse> findAll() {
        return orderRepository.findAllForAdmin();
    }

    public AdminOrderResponse updateStatus(String orderNumber, OrderStatus status) {
        if (!orderRepository.updateStatus(orderNumber, status)) {
            throw new ResourceNotFoundException("Commande introuvable.");
        }
        return orderRepository.findAllForAdmin().stream()
                .filter(order -> order.orderNumber().equals(orderNumber))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Commande introuvable."));
    }
}
