package com.coffeeshop.service;

import com.coffeeshop.dto.request.UserCreateRequest;
import com.coffeeshop.dto.request.UserProfileUpdateRequest;
import com.coffeeshop.dto.request.UserRoleUpdateRequest;
import com.coffeeshop.dto.response.UserDto;
import com.coffeeshop.entity.Role;
import com.coffeeshop.entity.User;
import com.coffeeshop.enums.RoleName;
import com.coffeeshop.exception.BadRequestException;
import com.coffeeshop.exception.ResourceNotFoundException;
import com.coffeeshop.exception.UnauthorizedException;
import com.coffeeshop.repository.CafeTableRepository;
import com.coffeeshop.repository.RoleRepository;
import com.coffeeshop.repository.UserRepository;
import com.coffeeshop.security.UserDetailsImpl;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserService {

    private static final Logger logger = LoggerFactory.getLogger(UserService.class);


    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private CafeTableRepository cafeTableRepository; // To check for bookings before deletion

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private AuthService authService;


    public List<UserDto> getAllUsers() {
        List<User> users = userRepository.findAll();
        return users.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public UserDto getUserById(Long id) {
        User user = findUserByIdOrThrow(id);
        return mapToDto(user);
    }

    @Transactional
    public UserDto createUser(UserCreateRequest createRequest) {
        if (userRepository.existsByUsername(createRequest.getUsername())) {
            throw new BadRequestException("Error: Username is already taken!");
        }
        if (userRepository.existsByEmail(createRequest.getEmail())) {
            throw new BadRequestException("Error: Email is already in use!");
        }

        User user = new User(createRequest.getUsername(),
                createRequest.getEmail(),
                passwordEncoder.encode(createRequest.getPassword()));

        Set<Role> roles = parseRoles(createRequest.getRoles());
        user.setRoles(roles);

        User savedUser = userRepository.save(user);
        logger.info("Admin created new user '{}' (ID: {}) with roles: {}", savedUser.getUsername(), savedUser.getId(), roles.stream().map(r -> r.getName().name()).collect(Collectors.toSet()));
        return mapToDto(savedUser);
    }

    @Transactional
    public UserDto updateUserRoles(Long id, UserRoleUpdateRequest roleUpdateRequest) {
        User user = findUserByIdOrThrow(id);

        Set<Role> newRoles = parseRoles(roleUpdateRequest.getRoles());

        user.setRoles(newRoles);
        User updatedUser = userRepository.save(user);
        logger.info("Admin updated roles for user '{}' (ID: {}) to: {}", updatedUser.getUsername(), updatedUser.getId(), newRoles.stream().map(r -> r.getName().name()).collect(Collectors.toSet()));

        return mapToDto(updatedUser);
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = findUserByIdOrThrow(id);

        // Optional: Prevent deleting the user if they have active bookings
        long bookingCount = cafeTableRepository.findByBookedByUser_Id(id).size();
        if (bookingCount > 0) {
            throw new BadRequestException("Cannot delete user " + user.getUsername() + " because they have " + bookingCount + " active table booking(s).");
        }

        userRepository.delete(user);
        logger.info("Admin deleted user '{}' (ID: {})", user.getUsername(), user.getId());
    }

    @Transactional(readOnly = true) // Giao dịch chỉ đọc
    public UserDto getCurrentUserProfile() {
        // Cách 1: Dùng AuthService
        UserDetailsImpl userDetails = authService.getCurrentUserDetails();
        if (userDetails == null) {
            throw new UnauthorizedException("Authentication required to get user profile.");
        }
        // Lấy User entity đầy đủ từ DB dựa trên ID trong UserDetails
        User user = findUserByIdOrThrow(userDetails.getId()); // Tái sử dụng hàm helper
        return mapToDto(user); // Map sang DTO
    }

    @Transactional
    public UserDto updateCurrentUserProfile(UserProfileUpdateRequest updateRequest) {
        UserDetailsImpl userDetails = authService.getCurrentUserDetails();
        if (userDetails == null) {
            throw new UnauthorizedException("Authentication required to update profile.");
        }
        Long currentUserId = userDetails.getId();
        User currentUser = findUserByIdOrThrow(currentUserId); // Lấy entity hiện tại

        // Kiểm tra xem username mới có bị trùng với user khác không
        Optional<User> userByNewUsername = userRepository.findByUsername(updateRequest.getUsername());
        if (userByNewUsername.isPresent() && !userByNewUsername.get().getId().equals(currentUserId)) {
            throw new BadRequestException("Error: Username '" + updateRequest.getUsername() + "' is already taken!");
        }

        // Kiểm tra xem email mới có bị trùng với user khác không
        Optional<User> userByNewEmail = userRepository.findByEmail(updateRequest.getEmail());
        if(userRepository.existsByEmail(updateRequest.getEmail()) && !currentUser.getEmail().equalsIgnoreCase(updateRequest.getEmail())) { throw new BadRequestException("Error: Email '" + updateRequest.getEmail() + "' is already in use!");
        }


        // Cập nhật các trường được phép
        currentUser.setUsername(updateRequest.getUsername());
        currentUser.setEmail(updateRequest.getEmail());
        // KHÔNG cập nhật password ở đây, nên có endpoint riêng

        User updatedUser = userRepository.save(currentUser);
        logger.info("User ID {} updated their profile. New username: {}, New email: {}", updatedUser.getId(), updatedUser.getUsername(), updatedUser.getEmail());


        return mapToDto(updatedUser);
    }
    // --- Helper Methods ---

    private User findUserByIdOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
    }

    // Helper to parse string roles into Role entities
    private Set<Role> parseRoles(Set<String> strRoles) {
        Set<Role> roles = new HashSet<>();

        if (strRoles == null || strRoles.isEmpty()) {
            // Default to ROLE_USER if no roles specified during creation
            Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
                    .orElseThrow(() -> new RuntimeException("Error: Role USER is not found."));
            roles.add(userRole);
        } else {
            strRoles.forEach(roleStr -> {
                RoleName roleName;
                try {
                    // Ensure role names match enum constants (e.g., "ROLE_ADMIN", "ROLE_USER")
                    roleName = RoleName.valueOf(roleStr.toUpperCase());
                } catch (IllegalArgumentException e) {
                    throw new BadRequestException("Error: Role '" + roleStr + "' not found.");
                }

                Role role = roleRepository.findByName(roleName)
                        .orElseThrow(() -> new RuntimeException("Error: Role " + roleName + " is not found in DB.")); // Should not happen
                roles.add(role);
            });
        }
        return roles;
    }

    // Helper method to map Entity to DTO
    private UserDto mapToDto(User user) {
        UserDto userDto = modelMapper.map(user, UserDto.class);
        // Map roles explicitly
        userDto.setRoles(user.getRoles().stream()
                .map(role -> role.getName().name())
                .collect(Collectors.toSet()));
        return userDto;
    }
}