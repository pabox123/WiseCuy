package edu.icesi.wisecuy.service;

import edu.icesi.wisecuy.dto.RegistrationRequest;
import edu.icesi.wisecuy.model.Role;
import edu.icesi.wisecuy.model.User;
import edu.icesi.wisecuy.repository.UserRepository;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserRegistrationService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    public UserRegistrationService(UserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(RegistrationRequest request, Role role) {
        String username = request.username().trim().toLowerCase(Locale.ROOT);
        if (users.findByUsername(username).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El nombre de usuario ya está registrado.");
        }
        return users.save(new User(username, passwordEncoder.encode(request.password()),
                request.displayName().trim(), role));
    }
}
