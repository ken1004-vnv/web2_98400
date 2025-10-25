package com.coffeeshop.service;

import com.coffeeshop.dto.request.LoginRequest;
import com.coffeeshop.dto.request.RegisterRequest;
import com.coffeeshop.dto.response.JwtResponse;
import com.coffeeshop.dto.response.UserDto; // For register response
import com.coffeeshop.entity.Role;
import com.coffeeshop.entity.User;
import com.coffeeshop.enums.RoleName;
import com.coffeeshop.exception.BadRequestException;
import com.coffeeshop.repository.RoleRepository;
import com.coffeeshop.repository.UserRepository;
import com.coffeeshop.security.UserDetailsImpl;
import com.coffeeshop.security.jwt.JwtTokenProvider;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtTokenProvider jwtTokenProvider;

    @Autowired
    ModelMapper modelMapper; // Autowire ModelMapper


    @Transactional
    public UserDto registerUser(RegisterRequest registerRequest) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new BadRequestException("Error: Username is already taken!");
        }

        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Error: Email is already in use!");
        }

        // Create new user's account
        User user = new User(registerRequest.getUsername(),
                registerRequest.getEmail(),
                encoder.encode(registerRequest.getPassword()));

        Set<Role> roles = new HashSet<>();
        // Default role is USER
        Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
                .orElseThrow(() -> new RuntimeException("Error: Role USER is not found.")); // Should not happen if initialized
        roles.add(userRole);

        user.setRoles(roles);
        User savedUser = userRepository.save(user);

        // Map User entity to UserDto
        UserDto userDto = modelMapper.map(savedUser, UserDto.class);
        // Manually map roles if necessary (ModelMapper might need configuration)
        userDto.setRoles(savedUser.getRoles().stream()
                .map(role -> role.getName().name())
                .collect(Collectors.toSet()));

        return userDto;
    }

    public JwtResponse loginUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtTokenProvider.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        return new JwtResponse(jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                roles);
    }

    // Helper method to get the currently authenticated UserDetailsImpl
    public UserDetailsImpl getCurrentUserDetails() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }
        if (authentication.getPrincipal() instanceof UserDetailsImpl) {
            return (UserDetailsImpl) authentication.getPrincipal();
        }
        return null; // Should not happen if authenticated properly
    }
}