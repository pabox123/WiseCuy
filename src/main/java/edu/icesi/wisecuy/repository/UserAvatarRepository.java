package edu.icesi.wisecuy.repository;

import edu.icesi.wisecuy.model.UserAvatar;
import edu.icesi.wisecuy.model.UserAvatarId;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAvatarRepository extends JpaRepository<UserAvatar, UserAvatarId> {
    boolean existsByUserIdAndAvatarId(Long userId, Long avatarId);
    List<UserAvatar> findByUserUsername(String username);
}
