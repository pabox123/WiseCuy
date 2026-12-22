package edu.icesi.wisecuy.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class CuypointsTransaction {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User user;
    @Column(nullable = false)
    private long amount;
    @Column(nullable = false)
    private String reason;
    @Column(nullable = false)
    private Instant createdAt = Instant.now();
    protected CuypointsTransaction() {}
    public CuypointsTransaction(User user, long amount, String reason) {
        this.user = user; this.amount = amount; this.reason = reason;
    }
    public Long getId() { return id; }
    public User getUser() { return user; }
    public long getAmount() { return amount; }
    public String getReason() { return reason; }
    public Instant getCreatedAt() { return createdAt; }
}
