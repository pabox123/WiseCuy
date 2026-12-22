package edu.icesi.wisecuy.api;

import edu.icesi.wisecuy.dto.AdminUserDto;
import edu.icesi.wisecuy.dto.CreateUserRequest;
import edu.icesi.wisecuy.model.User;
import edu.icesi.wisecuy.repository.UserRepository;
import edu.icesi.wisecuy.service.UserRegistrationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final UserRepository users;
    private final UserRegistrationService registration;

    public AdminController(UserRepository users, UserRegistrationService registration) {
        this.users = users;
        this.registration = registration;
    }

    @GetMapping("/users")
    public List<AdminUserDto> users() {
        return users.findAll().stream()
                .map(user -> new AdminUserDto(user.getId(), user.getUsername(),
                        user.getDisplayName(), user.getRole().name()))
                .toList();
    }

    @PostMapping("/users")
    public ResponseEntity<AdminUserDto> createUser(@Valid @RequestBody CreateUserRequest request) {
        User user = registration.register(request.account(), request.role());
        return ResponseEntity.status(HttpStatus.CREATED).body(new AdminUserDto(user.getId(),
                user.getUsername(), user.getDisplayName(), user.getRole().name()));
    }
}
