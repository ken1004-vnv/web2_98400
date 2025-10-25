package com.coffeeshop.controller;

import com.coffeeshop.dto.request.CafeTableCreateRequest;
import com.coffeeshop.dto.request.CafeTableUpdateRequest;
import com.coffeeshop.dto.request.UserCreateRequest;
import com.coffeeshop.dto.request.UserRoleUpdateRequest;
import com.coffeeshop.dto.response.ApiResponse;
import com.coffeeshop.dto.response.CafeTableDto;
import com.coffeeshop.dto.response.UserDto;
import com.coffeeshop.service.CafeTableService;
import com.coffeeshop.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')") // All methods in this controller require ADMIN role
public class AdminController {

    @Autowired
    private CafeTableService cafeTableService;

    @Autowired
    private UserService userService;

    @PostMapping("/cafe-tables")
    public ResponseEntity<CafeTableDto> addCafeTable(@Valid @RequestBody CafeTableCreateRequest createRequest) {
        CafeTableDto newTable = cafeTableService.addCafeTable(createRequest);
        return new ResponseEntity<>(newTable, HttpStatus.CREATED);
    }

    @PutMapping("/cafe-tables/{id}")
    public ResponseEntity<CafeTableDto> updateCafeTable(@PathVariable Long id, @Valid @RequestBody CafeTableUpdateRequest updateRequest) {
        CafeTableDto updatedTable = cafeTableService.updateCafeTable(id, updateRequest);
        return ResponseEntity.ok(updatedTable);
    }

    @DeleteMapping("/cafe-tables/{id}")
    public ResponseEntity<ApiResponse> deleteCafeTable(@PathVariable Long id) {
        cafeTableService.deleteCafeTable(id);
        return ResponseEntity.ok(new ApiResponse(true, "Cafe table deleted successfully."));
    }

    @PostMapping("/cafe-tables/{id}/cancel-booking")
    public ResponseEntity<CafeTableDto> adminCancelBooking(@PathVariable Long id) {
        CafeTableDto updatedTable = cafeTableService.adminCancelBooking(id);
        return ResponseEntity.ok(updatedTable);
    }

    @PostMapping("/cafe-tables/{id}/make-available")
    public ResponseEntity<CafeTableDto> makeTableAvailable(@PathVariable Long id) {
        CafeTableDto updatedTable = cafeTableService.makeTableAvailable(id);
        return ResponseEntity.ok(updatedTable);
    }

    // --- User Management (Admin) ---

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<UserDto> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<UserDto> getUserById(@PathVariable Long id) {
        UserDto user = userService.getUserById(id);
        return ResponseEntity.ok(user);
    }

    @PostMapping("/users")
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody UserCreateRequest createRequest) {
        UserDto newUser = userService.createUser(createRequest);
        return new ResponseEntity<>(newUser, HttpStatus.CREATED);
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<UserDto> updateUserRole(@PathVariable Long id, @Valid @RequestBody UserRoleUpdateRequest roleUpdateRequest) {
        UserDto updatedUser = userService.updateUserRoles(id, roleUpdateRequest);
        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<ApiResponse> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(new ApiResponse(true, "User deleted successfully."));
        // return ResponseEntity.noContent().build(); // Alternative: 204 No Content
    }
}