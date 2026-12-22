package edu.icesi.wisecuy.api;

import edu.icesi.wisecuy.dto.*;
import edu.icesi.wisecuy.model.User;
import edu.icesi.wisecuy.repository.UserRepository;
import edu.icesi.wisecuy.service.UserRegistrationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.*;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository contextRepository;
    private final SessionAuthenticationStrategy sessionAuthenticationStrategy;
    private final UserRepository users;
    private final UserRegistrationService registration;

    public AuthController(AuthenticationManager authenticationManager,
                          SecurityContextRepository contextRepository,
                          SessionAuthenticationStrategy sessionAuthenticationStrategy, UserRepository users,
                          UserRegistrationService registration) {
        this.authenticationManager = authenticationManager; this.contextRepository = contextRepository;
        this.sessionAuthenticationStrategy = sessionAuthenticationStrategy; this.users = users;
        this.registration = registration;
    }

    @GetMapping("/csrf")
    public CsrfDto csrf(CsrfToken token) { return new CsrfDto(token.getHeaderName(), token.getToken()); }

    @PostMapping("/login")
    public UserDto login(@Valid @RequestBody LoginRequest request, HttpServletRequest servletRequest,
                         HttpServletResponse servletResponse) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password()));
        sessionAuthenticationStrategy.onAuthentication(authentication, servletRequest, servletResponse);
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, servletRequest, servletResponse);
        return userDto(authentication.getName());
    }

    @PostMapping("/register")
    public ResponseEntity<UserDto> register(@Valid @RequestBody RegistrationRequest request) {
        User user = registration.register(request, edu.icesi.wisecuy.model.Role.ESTUDIANTE);
        return ResponseEntity.status(HttpStatus.CREATED).body(userDto(user.getUsername()));
    }

    @PostMapping("/logout")
    public void logout(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
    }

    @GetMapping("/me")
    public UserDto me(Authentication authentication) { return userDto(authentication.getName()); }

    private UserDto userDto(String username) {
        User user = users.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
        return new UserDto(user.getUsername(), user.getDisplayName(), user.getRole().name(), user.getCuypoints());
    }
}
