package com.reseacess.api.vehicle;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;

import javax.imageio.ImageIO;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.server.ResponseStatusException;

class VehicleImageStorageServiceTest {

    @TempDir
    Path tempDirectory;

    @Test
    void storesValidatedPngWithGeneratedName() throws Exception {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB), "png", output);
        VehicleImageStorageService storage = new VehicleImageStorageService(tempDirectory.toString());

        String imagePath = storage.store(new MockMultipartFile("file", "vehicle.png", "image/png", output.toByteArray()));

        assertTrue(imagePath.matches("/uploads/[a-f0-9-]+\\.png"));
        assertTrue(Files.exists(tempDirectory.resolve(Path.of(imagePath).getFileName())));
    }

    @Test
    void rejectsNonImageFiles() {
        VehicleImageStorageService storage = new VehicleImageStorageService(tempDirectory.toString());
        MockMultipartFile file = new MockMultipartFile("file", "vehicle.png", "image/png", "not an image".getBytes());

        ResponseStatusException exception = assertThrows(ResponseStatusException.class, () -> storage.store(file));

        assertEquals(415, exception.getStatusCode().value());
    }

    @Test
    void rejectsImagesOverFiveMegabytes() {
        VehicleImageStorageService storage = new VehicleImageStorageService(tempDirectory.toString());
        MockMultipartFile file = new MockMultipartFile("file", "vehicle.png", "image/png", new byte[5 * 1024 * 1024 + 1]);

        ResponseStatusException exception = assertThrows(ResponseStatusException.class, () -> storage.store(file));

        assertEquals(413, exception.getStatusCode().value());
    }
}
