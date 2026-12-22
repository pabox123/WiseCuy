package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
@Table(name = "app_users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true)
    private String username;
    @Column(nullable = false)
    private String passwordHash;
    @Column(nullable = false)
    private String displayName;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.ESTUDIANTE;
    @Column(nullable = false)
    private long cuypoints;
    @Column(nullable = false)
    private boolean enabled = true;

    protected User() {}

    public User(String username, String passwordHash, String displayName, Role role) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.displayName = displayName;
        this.role = role;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
    public String getDisplayName() { return displayName; }
    public Role getRole() { return role; }
    public long getCuypoints() { return cuypoints; }
    public boolean isEnabled() { return enabled; }
    public void setCuypoints(long cuypoints) { this.cuypoints = cuypoints; }
}
