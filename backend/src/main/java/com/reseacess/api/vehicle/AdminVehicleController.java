package com.reseacess.api.vehicle;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/vehicles")
public class AdminVehicleController {

    private final VehicleRepository vehicleRepository;
    private final VehicleImageStorageService imageStorage;

    public AdminVehicleController(VehicleRepository vehicleRepository, VehicleImageStorageService imageStorage) {
        this.vehicleRepository = vehicleRepository;
        this.imageStorage = imageStorage;
    }

    @PostMapping(path = "/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public VehicleImageResponse uploadImage(@RequestParam("file") MultipartFile file) {
        return new VehicleImageResponse(imageStorage.store(file));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Vehicle createVehicle(@Valid @RequestBody CreateVehicleRequest request) {
        return vehicleRepository.create(request);
    }
}
