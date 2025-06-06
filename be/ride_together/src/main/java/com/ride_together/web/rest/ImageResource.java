package com.ride_together.web.rest;

import com.ride_together.service.ImageService;
import io.minio.errors.*;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;

@RestController
@RequestMapping("/image")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ImageResource {
    ImageService imageService;

    @GetMapping
    public ResponseEntity<String> getImage(@RequestParam(name = "folder") String folder,
                                           @RequestParam(name = "fileName") String fileName,
                                           @RequestParam(name = "userEmail") String userEmail
    )
            throws ServerException, InsufficientDataException, ErrorResponseException, IOException, NoSuchAlgorithmException, InvalidKeyException, InvalidResponseException, XmlParserException, InternalException {
        String url = imageService.getImage(fileName, folder, userEmail);
        return ResponseEntity.ok().body(url);
    }

}