package com.coffeeshop.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor // Creates constructor with all arguments
public class ApiResponse {
    private Boolean success;
    private String message;
}