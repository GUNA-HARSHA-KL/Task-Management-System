package com.forum.repository;

import com.forum.model.Discussion;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DiscussionRepository extends JpaRepository<Discussion, Long> {

    @Query("SELECT d FROM Discussion d JOIN FETCH d.author WHERE d.id = :id")
    Optional<Discussion> findByIdWithAuthor(Long id);

    @Query("SELECT d FROM Discussion d JOIN FETCH d.author ORDER BY d.createdAt DESC")
    List<Discussion> findAllWithAuthor();

    @Query(
            """
            SELECT d FROM Discussion d
            JOIN FETCH d.author
            WHERE LOWER(d.category) = LOWER(:category)
            ORDER BY d.createdAt DESC
            """)
    List<Discussion> findByCategory(@Param("category") String category);

    @Query(
            """
            SELECT d FROM Discussion d
            JOIN FETCH d.author
            WHERE LOWER(d.title) LIKE LOWER(CONCAT('%', :q, '%')) OR
                  LOWER(d.content) LIKE LOWER(CONCAT('%', :q, '%')) OR
                  LOWER(d.category) LIKE LOWER(CONCAT('%', :q, '%'))
            ORDER BY d.createdAt DESC
            """)
    List<Discussion> searchText(@Param("q") String q);

    @Query(
            """
            SELECT d FROM Discussion d
            JOIN FETCH d.author
            WHERE LOWER(d.category) = LOWER(:category)
            AND (LOWER(d.title) LIKE LOWER(CONCAT('%', :q, '%')) OR
                 LOWER(d.content) LIKE LOWER(CONCAT('%', :q, '%')) OR
                 LOWER(d.category) LIKE LOWER(CONCAT('%', :q, '%')))
            ORDER BY d.createdAt DESC
            """)
    List<Discussion> searchByCategoryAndText(
            @Param("category") String category, @Param("q") String q);

    @Query("SELECT d FROM Discussion d JOIN FETCH d.author ORDER BY d.likeCount DESC, d.createdAt DESC")
    List<Discussion> findTrending(org.springframework.data.domain.Pageable pageable);

    @Query(
            """
            SELECT d FROM Discussion d JOIN FETCH d.author
            WHERE d.category IN :categories
            ORDER BY d.likeCount DESC, d.createdAt DESC
            """)
    List<Discussion> findByCategories(
            @Param("categories") List<String> categories,
            org.springframework.data.domain.Pageable pageable);

    long countByAuthorId(Long authorId);
}
