package com.coffeeshop.controller;

import com.coffeeshop.dto.request.UserProfileUpdateRequest;
import com.coffeeshop.dto.response.UserDto;
import com.coffeeshop.entity.User; // Import User entity
import com.coffeeshop.service.AuthService; // Inject AuthService hoặc UserService
import com.coffeeshop.service.UserService; // Inject UserService nếu có logic riêng
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper; // Import ModelMapper
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*; // Import các annotation cần thiết

import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users") // Đường dẫn gốc cho các API liên quan đến user
public class UserController { // Đặt tên là UserController hợp lý hơn

    // Inject Service cần thiết (AuthService có hàm lấy user hiện tại,
    // hoặc tạo UserService riêng cho logic user)
    @Autowired
    private AuthService authService;

    @Autowired
    private UserService userService; // Nếu có logic user phức tạp hơn

    @Autowired
    private ModelMapper modelMapper; // Để map User -> UserDto

    // Endpoint lấy thông tin user hiện tại
    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<UserDto> getCurrentUserProfile() {
        UserDto userDto = userService.getCurrentUserProfile();
        return ResponseEntity.ok(userDto);
    }

    @PutMapping("/me")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')") // Cần đăng nhập
    public ResponseEntity<UserDto> updateCurrentUserProfile(@Valid @RequestBody UserProfileUpdateRequest updateRequest) {
        UserDto updatedUser = userService.updateCurrentUserProfile(updateRequest);
        return ResponseEntity.ok(updatedUser);
    }


}