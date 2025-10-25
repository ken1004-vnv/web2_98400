package com.coffeeshop.entity;

import com.coffeeshop.enums.TableStatus;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "cafe_tables")
@Getter
@Setter
@NoArgsConstructor
public class CafeTable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @NotNull
    @Min(1)
    @Column(nullable = false)
    private Integer capacity;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TableStatus status = TableStatus.AVAILABLE;

    @ManyToOne(fetch = FetchType.LAZY) // LAZY fetching is generally preferred
    @JoinColumn(name = "booked_by_user_id") // Foreign key column
    private User bookedByUser; // The user who booked this table, null if available

    public CafeTable(String name, Integer capacity) {
        this.name = name;
        this.capacity = capacity;
        this.status = TableStatus.AVAILABLE;
    }
}