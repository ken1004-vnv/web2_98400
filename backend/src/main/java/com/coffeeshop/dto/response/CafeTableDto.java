package com.coffeeshop.dto.response;

import com.coffeeshop.enums.TableStatus;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CafeTableDto {
    private Long id;
    private String name;
    private Integer capacity;
    private TableStatus status;
    private Long bookedByUserId;
    private String bookedByUsername;
}