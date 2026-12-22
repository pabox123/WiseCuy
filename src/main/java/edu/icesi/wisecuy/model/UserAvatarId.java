package edu.icesi.wisecuy.model;

import java.io.Serializable;
import java.util.Objects;

public class UserAvatarId implements Serializable {
    private Long user;
    private Long avatar;
    public UserAvatarId() {}
    public UserAvatarId(Long user, Long avatar) { this.user = user; this.avatar = avatar; }
    @Override public boolean equals(Object other) {
        return other instanceof UserAvatarId id && Objects.equals(user, id.user) && Objects.equals(avatar, id.avatar);
    }
    @Override public int hashCode() { return Objects.hash(user, avatar); }
}
