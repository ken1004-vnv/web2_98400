package com.coffeeshop.dto.request;

import com.coffeeshop.enums.TableStatus; // Import needed if updating status directly
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CafeTableUpdateRequest {
    // Allow updating name and capacity. Status changes via specific actions.
    @NotBlank(message = "Table name cannot be blank")
    private String name;

    @NotNull(message = "Capacity cannot be null")
    @Min(value = 1, message = "Capacity must be at least 1")
    private Integer capacity;

}