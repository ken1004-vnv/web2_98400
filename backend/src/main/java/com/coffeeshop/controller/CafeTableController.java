package com.coffeeshop.controller;

import com.coffeeshop.dto.response.CafeTableDto;
import com.coffeeshop.service.CafeTableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cafe-tables")
public class CafeTableController {

    @Autowired
    private CafeTableService cafeTableService;

    // GET /api/cafe-tables - Public / Authenticated
    @GetMapping
    public ResponseEntity<List<CafeTableDto>> getAllTables() {
        List<CafeTableDto> tables = cafeTableService.getAllCafeTables();
        return ResponseEntity.ok(tables);
    }

    // GET /api/cafe-tables/{id} - Public / Authenticated
    @GetMapping("/{id}")
    public ResponseEntity<CafeTableDto> getTableById(@PathVariable Long id) {
        CafeTableDto table = cafeTableService.getCafeTableById(id);
        return ResponseEntity.ok(table);
    }

    // POST /api/cafe-tables/{id}/book - Authenticated (User)
    @PostMapping("/{id}/book")
    @PreAuthorize("hasRole('USER')") // Ensures only users with ROLE_USER can call this
    public ResponseEntity<CafeTableDto> bookTable(@PathVariable Long id) {
        // SecurityContextHolder could be used here too, but service layer handles logic
        CafeTableDto updatedTable = cafeTableService.bookCafeTable(id);
        return ResponseEntity.ok(updatedTable);
    }

    // POST /api/cafe-tables/{id}/cancel - Authenticated (User)
    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('USER')") // Ensures only users with ROLE_USER can call this
    public ResponseEntity<CafeTableDto> cancelMyBooking(@PathVariable Long id) {
        // Service layer will verify if the current user actually owns the booking
        CafeTableDto updatedTable = cafeTableService.cancelMyBooking(id);
        return ResponseEntity.ok(updatedTable);
    }

    @GetMapping("/my-bookings")
    @PreAuthorize("hasRole('USER')") // Đảm bảo chỉ user đã đăng nhập mới gọi được
    public ResponseEntity<List<CafeTableDto>> getMyBookings() {
        // Gọi phương thức service vừa thêm
        List<CafeTableDto> bookings = cafeTableService.getMyBookingsForCurrentUser();
        return ResponseEntity.ok(bookings);
    }
}