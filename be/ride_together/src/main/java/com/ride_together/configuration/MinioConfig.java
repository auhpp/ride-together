package com.ride_together.configuration;

import io.minio.MinioClient;
import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@Getter
public class MinioConfig {
    @Value("${minio.endpoint}")
    public String endpoint;

    @Value("${minio.username}")
    public String username;

    @Value("${minio.password}")
    public String password;

    @Value("${minio.bucket-name}")
    String bucketName;

    @Bean
    public MinioClient minioClient() {
        return MinioClient.builder()
                .endpoint(endpoint)
                .credentials(username, password)
                .build();
    }
}

