package com.coffeeshop.config;

import org.modelmapper.ModelMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppConfig {

    @Bean
    public ModelMapper modelMapper() {
        // Basic configuration, customize if needed
        ModelMapper modelMapper = new ModelMapper();
        return modelMapper;
    }
}