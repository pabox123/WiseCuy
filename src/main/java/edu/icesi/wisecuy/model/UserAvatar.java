package edu.icesi.wisecuy.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@IdClass(UserAvatarId.class)
public class UserAvatar {
    @Id @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User user;
    @Id @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Avatar avatar;
    @Column(nullable = false)
    private Instant purchasedAt = Instant.now();

    protected UserAvatar() {}
    public UserAvatar(User user, Avatar avatar) { this.user = user; this.avatar = avatar; }
    public User getUser() { return user; }
    public Avatar getAvatar() { return avatar; }
    public Instant getPurchasedAt() { return purchasedAt; }
}
