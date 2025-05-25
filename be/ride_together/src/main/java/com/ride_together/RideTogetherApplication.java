package com.ride_together;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
//@SpringBootApplication(exclude = {SecurityAutoConfiguration.class})
public class RideTogetherApplication {

    public static void main(String[] args) {
        SpringApplication.run(RideTogetherApplication.class, args);
    }

}
