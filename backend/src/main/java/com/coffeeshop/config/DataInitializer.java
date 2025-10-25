package com.coffeeshop.config;

import com.coffeeshop.entity.Role;
import com.coffeeshop.entity.User;
import com.coffeeshop.enums.RoleName;
import com.coffeeshop.repository.RoleRepository;
import com.coffeeshop.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    RoleRepository roleRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    // You could externalize these defaults to application.properties
    private final String adminUsername = "admin";
    private final String adminEmail = "admin@coffeeshop.com";
    private final String adminPassword = "adminpassword"; // Change this!

    @Override
    public void run(String... args) throws Exception {
        logger.info("Checking for initial data...");

        // --- Initialize Roles ---
        initializeRole(RoleName.ROLE_USER);
        initializeRole(RoleName.ROLE_ADMIN);

        // --- Initialize Admin User ---
        if (!userRepository.existsByUsername(adminUsername)) {
            logger.info("Admin user not found, creating...");
            User adminUser = new User();
            adminUser.setUsername(adminUsername);
            adminUser.setEmail(adminEmail);
            adminUser.setPassword(passwordEncoder.encode(adminPassword)); // Hash the password

            Set<Role> roles = new HashSet<>();
            Role adminRole = roleRepository.findByName(RoleName.ROLE_ADMIN)
                    .orElseThrow(() -> new RuntimeException("Error: Admin role not found during init."));
            Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
                    .orElseThrow(() -> new RuntimeException("Error: User role not found during init."));

            roles.add(adminRole);
            roles.add(userRole); // Admins usually also have USER role capabilities
            adminUser.setRoles(roles);

            userRepository.save(adminUser);
            logger.info("Admin user '{}' created successfully.", adminUsername);
        } else {
            logger.info("Admin user '{}' already exists.", adminUsername);
        }

        logger.info("Data initialization check complete.");
    }

    private void initializeRole(RoleName roleName) {
        Optional<Role> roleOptional = roleRepository.findByName(roleName);
        if (roleOptional.isEmpty()) {
            Role role = new Role(roleName);
            roleRepository.save(role);
            logger.info("Role {} initialized.", roleName);
        } else {
            logger.debug("Role {} already exists.", roleName);
        }
    }
}