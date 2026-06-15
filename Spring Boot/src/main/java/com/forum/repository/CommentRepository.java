package com.forum.repository;

import com.forum.model.Comment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    long countByDiscussionId(Long discussionId);

    @Query(
            """
            SELECT c FROM Comment c JOIN FETCH c.author
            WHERE c.discussion.id = :discussionId AND c.parent IS NULL
            ORDER BY c.createdAt ASC
            """)
    List<Comment> findTopLevelByDiscussionId(@Param("discussionId") Long discussionId);

    @Query(
            """
            SELECT c FROM Comment c JOIN FETCH c.author
            WHERE c.parent.id = :parentId
            ORDER BY c.createdAt ASC
            """)
    List<Comment> findRepliesByParentId(@Param("parentId") Long parentId);
}
