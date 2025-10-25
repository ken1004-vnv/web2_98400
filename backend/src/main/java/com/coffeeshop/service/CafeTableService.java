package com.coffeeshop.service;

import com.coffeeshop.dto.request.CafeTableCreateRequest;
import com.coffeeshop.dto.request.CafeTableUpdateRequest;
import com.coffeeshop.dto.response.CafeTableDto;
import com.coffeeshop.entity.CafeTable;
import com.coffeeshop.entity.User;
import com.coffeeshop.enums.TableStatus;
import com.coffeeshop.exception.BadRequestException;
import com.coffeeshop.exception.ResourceNotFoundException;
import com.coffeeshop.exception.UnauthorizedException;
import com.coffeeshop.repository.CafeTableRepository;
import com.coffeeshop.repository.UserRepository; // Need this for user lookups
import com.coffeeshop.security.UserDetailsImpl;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import java.util.List;
import java.util.stream.Collectors;

@Service
public class CafeTableService {

    private static final Logger logger = LoggerFactory.getLogger(CafeTableService.class);

    @Autowired
    private CafeTableRepository cafeTableRepository;

    @Autowired
    private UserRepository userRepository; // Inject UserRepository

    @Autowired
    private ModelMapper modelMapper; // Use ModelMapper for DTO conversion

    @Autowired
    private AuthService authService; // To get current user

    // --- Public / Authenticated User Methods ---

    public List<CafeTableDto> getAllCafeTables() {
        List<CafeTable> tables = cafeTableRepository.findAll();
        return tables.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public CafeTableDto getCafeTableById(Long id) {
        CafeTable table = findTableByIdOrThrow(id);
        return mapToDto(table);
    }

    @Transactional // Make method transactional
    public CafeTableDto bookCafeTable(Long id) {
        UserDetailsImpl currentUserDetails = authService.getCurrentUserDetails();
        if (currentUserDetails == null) {
            throw new UnauthorizedException("User must be logged in to book a table.");
        }
        Long userId = currentUserDetails.getId();
        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId)); // Fetch the User entity

        CafeTable table = findTableByIdOrThrow(id);

        if (table.getStatus() == TableStatus.BOOKED) {
            throw new BadRequestException("Table " + id + " is already booked.");
        }

        table.setStatus(TableStatus.BOOKED);
        table.setBookedByUser(currentUser); // Set the User entity

        CafeTable updatedTable = cafeTableRepository.save(table);
        logger.info("User '{}' (ID: {}) booked table '{}' (ID: {})", currentUser.getUsername(), userId, updatedTable.getName(), updatedTable.getId());
        return mapToDto(updatedTable);
    }

    @Transactional
    public CafeTableDto cancelMyBooking(Long id) {
        UserDetailsImpl currentUserDetails = authService.getCurrentUserDetails();
        if (currentUserDetails == null) {
            throw new UnauthorizedException("User must be logged in to cancel a booking.");
        }
        Long userId = currentUserDetails.getId();
        String username = currentUserDetails.getUsername();

        CafeTable table = findTableByIdOrThrow(id);

        if (table.getStatus() != TableStatus.BOOKED) {
            throw new BadRequestException("Table " + id + " is not booked.");
        }

        // Check if the current user is the one who booked the table
        if (table.getBookedByUser() == null || !table.getBookedByUser().getId().equals(userId)) {
            throw new UnauthorizedException("You are not authorized to cancel the booking for table " + id);
        }

        User bookingUser = table.getBookedByUser(); // Get user before detaching
        table.setStatus(TableStatus.AVAILABLE);
        table.setBookedByUser(null); // Remove the booking user association

        CafeTable updatedTable = cafeTableRepository.save(table);
        logger.info("User '{}' (ID: {}) canceled booking for table '{}' (ID: {})", username, userId, updatedTable.getName(), updatedTable.getId());
        return mapToDto(updatedTable);
    }

    // --- Admin Methods ---

    @Transactional
    public CafeTableDto addCafeTable(CafeTableCreateRequest createRequest) {
        CafeTable table = new CafeTable(createRequest.getName(), createRequest.getCapacity());
        table.setStatus(TableStatus.AVAILABLE); // Ensure status is set correctly
        CafeTable savedTable = cafeTableRepository.save(table);
        logger.info("Admin added new table '{}' (ID: {}) with capacity {}", savedTable.getName(), savedTable.getId(), savedTable.getCapacity());
        return mapToDto(savedTable);
    }

    @Transactional
    public CafeTableDto updateCafeTable(Long id, CafeTableUpdateRequest updateRequest) {
        CafeTable table = findTableByIdOrThrow(id);

        // Update allowed fields
        table.setName(updateRequest.getName());
        table.setCapacity(updateRequest.getCapacity());
        // Status is not updated here, use dedicated actions

        CafeTable updatedTable = cafeTableRepository.save(table);
        logger.info("Admin updated table '{}' (ID: {})", updatedTable.getName(), updatedTable.getId());
        return mapToDto(updatedTable);
    }

    @Transactional
    public void deleteCafeTable(Long id) {
        CafeTable table = findTableByIdOrThrow(id);

        // Prevent deletion if the table is currently booked
        if (table.getStatus() == TableStatus.BOOKED) {
            throw new BadRequestException("Cannot delete table " + id + " because it is currently booked.");
        }

        cafeTableRepository.delete(table);
        logger.info("Admin deleted table '{}' (ID: {})", table.getName(), table.getId());
    }

    @Transactional
    public CafeTableDto adminCancelBooking(Long id) {
        CafeTable table = findTableByIdOrThrow(id);

        if (table.getStatus() != TableStatus.BOOKED) {
            throw new BadRequestException("Table " + id + " is not currently booked.");
        }

        User bookingUser = table.getBookedByUser(); // Get user for logging before detaching
        String username = (bookingUser != null) ? bookingUser.getUsername() : "unknown";
        Long userId = (bookingUser != null) ? bookingUser.getId() : null;

        table.setStatus(TableStatus.AVAILABLE);
        table.setBookedByUser(null);

        CafeTable updatedTable = cafeTableRepository.save(table);
        logger.info("Admin canceled booking for table '{}' (ID: {}). Original booker: '{}' (ID: {})", updatedTable.getName(), updatedTable.getId(), username, userId);
        return mapToDto(updatedTable);
    }

    @Transactional
    public CafeTableDto makeTableAvailable(Long id) {
        CafeTable table = findTableByIdOrThrow(id);

        // This action makes sense even if the table is already available,
        // acting as a reset or confirmation.
        if (table.getStatus() == TableStatus.BOOKED) {
            logger.warn("Admin marking table '{}' (ID: {}) as AVAILABLE. It was previously booked by user ID: {}", table.getName(), table.getId(), table.getBookedByUser() != null ? table.getBookedByUser().getId() : "null");
        }

        table.setStatus(TableStatus.AVAILABLE);
        table.setBookedByUser(null); // Ensure no user is associated

        CafeTable updatedTable = cafeTableRepository.save(table);
        logger.info("Admin marked table '{}' (ID: {}) as AVAILABLE", updatedTable.getName(), updatedTable.getId());
        return mapToDto(updatedTable);
    }

    @Transactional(readOnly = true) // Đánh dấu là giao dịch chỉ đọc
    public List<CafeTableDto> getMyBookingsForCurrentUser() {
        UserDetailsImpl currentUserDetails = authService.getCurrentUserDetails();
        if (currentUserDetails == null) {
            // Nếu API yêu cầu phải đăng nhập, ném lỗi là phù hợp
            throw new UnauthorizedException("User must be logged in to view their bookings.");
            // Hoặc trả về danh sách rỗng nếu bạn muốn xử lý khác
            // return Collections.emptyList();
        }
        Long userId = currentUserDetails.getId();

        // Sử dụng phương thức đã có trong Repository
        List<CafeTable> tables = cafeTableRepository.findByBookedByUser_Id(userId);

        // Map danh sách Entity sang danh sách DTO
        return tables.stream()
                .map(this::mapToDto) // Tái sử dụng hàm mapToDto hiện có
                .collect(Collectors.toList());
    }

    // --- Helper Methods ---

    private CafeTable findTableByIdOrThrow(Long id) {
        return cafeTableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CafeTable", "id", id));
    }

    // Helper method to map Entity to DTO
    private CafeTableDto mapToDto(CafeTable table) {
        CafeTableDto dto = modelMapper.map(table, CafeTableDto.class);
        if (table.getBookedByUser() != null) {
            dto.setBookedByUserId(table.getBookedByUser().getId());
            dto.setBookedByUsername(table.getBookedByUser().getUsername()); // Add username if needed
        } else {
            dto.setBookedByUserId(null);
            dto.setBookedByUsername(null);
        }
        return dto;
    }
}