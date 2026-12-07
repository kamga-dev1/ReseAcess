package com.reseacess.api.vehicle;

import java.util.List;

import com.reseacess.api.common.ResourceNotFoundException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final VehicleRepository vehicleRepository;

    public VehicleController(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    @GetMapping
    public List<Vehicle> getVehicles() {
        return vehicleRepository.findAvailable();
    }

    @GetMapping("/{id}")
    public Vehicle getVehicle(@PathVariable String id) {
        return vehicleRepository.findAvailableById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Véhicule introuvable."));
    }
}
