package com.coffeeshop.repository;

import com.coffeeshop.entity.CafeTable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CafeTableRepository extends JpaRepository<CafeTable, Long> {

    // Find tables booked by a specific user ID
    List<CafeTable> findByBookedByUser_Id(Long userId);

    // Find a specific table booked by a specific user ID
    Optional<CafeTable> findByIdAndBookedByUser_Id(Long tableId, Long userId);

    // Check if a table exists and is booked (useful for deletion check)
    boolean existsByIdAndStatus(Long id, com.coffeeshop.enums.TableStatus status);
}