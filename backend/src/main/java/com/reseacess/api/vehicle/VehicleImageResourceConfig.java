package com.reseacess.api.vehicle;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class VehicleImageResourceConfig implements WebMvcConfigurer {

    private final VehicleImageStorageService imageStorage;

    public VehicleImageResourceConfig(VehicleImageStorageService imageStorage) {
        this.imageStorage = imageStorage;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(imageStorage.resourceLocation());
    }
}
