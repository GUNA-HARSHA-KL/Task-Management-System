package com.forum.repository;

import com.forum.model.DiscussionLike;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DiscussionLikeRepository extends JpaRepository<DiscussionLike, Long> {

    Optional<DiscussionLike> findByUserIdAndDiscussionId(Long userId, Long discussionId);

    boolean existsByUserIdAndDiscussionId(Long userId, Long discussionId);

    @Query("SELECT dl.discussion.id FROM DiscussionLike dl WHERE dl.user.id = :userId")
    Set<Long> findLikedDiscussionIds(@Param("userId") Long userId);

    @Query(
            """
            SELECT DISTINCT d.category FROM DiscussionLike dl
            JOIN dl.discussion d
            WHERE dl.user.id = :userId
            """)
    List<String> findLikedCategories(@Param("userId") Long userId);
}
