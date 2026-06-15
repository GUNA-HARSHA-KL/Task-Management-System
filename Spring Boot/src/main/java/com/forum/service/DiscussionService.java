package com.forum.service;

import com.forum.model.Discussion;
import com.forum.model.DiscussionLike;
import com.forum.model.User;
import com.forum.repository.CommentRepository;
import com.forum.repository.DiscussionLikeRepository;
import com.forum.repository.DiscussionRepository;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class DiscussionService {

    private static final int SIDEBAR_LIMIT = 10;

    private final DiscussionRepository discussionRepository;
    private final CommentRepository commentRepository;
    private final DiscussionLikeRepository discussionLikeRepository;
    private final CategoryService categoryService;
    private final UserService userService;

    public DiscussionService(
            DiscussionRepository discussionRepository,
            CommentRepository commentRepository,
            DiscussionLikeRepository discussionLikeRepository,
            CategoryService categoryService,
            UserService userService) {
        this.discussionRepository = discussionRepository;
        this.commentRepository = commentRepository;
        this.discussionLikeRepository = discussionLikeRepository;
        this.categoryService = categoryService;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<DiscussionResponse> list(String authorization, String category, String q) {
        User current = userService.currentUserOrNull(authorization);
        Set<Long> likedIds = likedIds(current);
        String cat = blankToNull(category);
        String query = blankToNull(q);
        return search(cat, query).stream()
                .map(d -> toDto(d, current, likedIds, true))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DiscussionResponse> trending(String authorization) {
        User current = userService.currentUserOrNull(authorization);
        Set<Long> likedIds = likedIds(current);
        return discussionRepository.findTrending(PageRequest.of(0, SIDEBAR_LIMIT)).stream()
                .map(d -> toDto(d, current, likedIds, true))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DiscussionResponse> recommended(String authorization) {
        User current = userService.currentUserOrNull(authorization);
        Set<Long> likedIds = likedIds(current);
        List<Discussion> rows;
        if (current != null) {
            List<String> cats = discussionLikeRepository.findLikedCategories(current.getId());
            if (!cats.isEmpty()) {
                rows =
                        discussionRepository.findByCategories(
                                cats, PageRequest.of(0, SIDEBAR_LIMIT));
            } else {
                rows = discussionRepository.findTrending(PageRequest.of(0, SIDEBAR_LIMIT));
            }
        } else {
            rows = discussionRepository.findTrending(PageRequest.of(0, SIDEBAR_LIMIT));
        }
        return rows.stream().map(d -> toDto(d, current, likedIds, true)).toList();
    }

    @Transactional(readOnly = true)
    public DiscussionResponse getById(String authorization, Long id) {
        Discussion discussion =
                discussionRepository
                        .findByIdWithAuthor(id)
                        .orElseThrow(
                                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Discussion not found"));
        User current = userService.currentUserOrNull(authorization);
        Set<Long> likedIds = likedIds(current);
        return toDto(discussion, current, likedIds, false);
    }

    @Transactional
    public DiscussionResponse create(String authorization, DiscussionRequest request) {
        categoryService.validateCategoryName(request.category());
        User author = userService.currentUser(authorization);
        Discussion discussion = new Discussion();
        discussion.setTitle(request.title().trim());
        discussion.setContent(request.content().trim());
        discussion.setCategory(request.category().trim());
        discussion.setAuthor(author);
        discussionRepository.save(discussion);
        return toDto(discussion, author, Set.of(), false);
    }

    @Transactional
    public DiscussionResponse update(String authorization, Long id, DiscussionRequest request) {
        Discussion discussion = loadForWrite(authorization, id);
        categoryService.validateCategoryName(request.category());
        discussion.setTitle(request.title().trim());
        discussion.setContent(request.content().trim());
        discussion.setCategory(request.category().trim());
        User current = userService.currentUser(authorization);
        return toDto(discussion, current, likedIds(current), false);
    }

    @Transactional
    public void delete(String authorization, Long id) {
        Discussion discussion = loadForWrite(authorization, id);
        discussionRepository.delete(discussion);
    }

    @Transactional
    public LikeResponse toggleLike(String authorization, Long id) {
        User user = userService.currentUser(authorization);
        Discussion discussion =
                discussionRepository
                        .findById(id)
                        .orElseThrow(
                                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Discussion not found"));

        var existing = discussionLikeRepository.findByUserIdAndDiscussionId(user.getId(), id);
        boolean liked;
        if (existing.isPresent()) {
            discussionLikeRepository.delete(existing.get());
            discussion.setLikeCount(Math.max(0, discussion.getLikeCount() - 1));
            liked = false;
        } else {
            discussionLikeRepository.save(new DiscussionLike(user, discussion));
            discussion.setLikeCount(discussion.getLikeCount() + 1);
            liked = true;
        }
        return new LikeResponse(discussion.getLikeCount(), liked);
    }

    private Discussion loadForWrite(String authorization, Long id) {
        Discussion discussion =
                discussionRepository
                        .findByIdWithAuthor(id)
                        .orElseThrow(
                                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Discussion not found"));
        User current = userService.currentUser(authorization);
        boolean isAdmin = current.isAdmin();
        boolean isOwner = discussion.getAuthor().getId().equals(current.getId());
        if (!isAdmin && !isOwner) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only modify your own discussions");
        }
        return discussion;
    }

    private DiscussionResponse toDto(
            Discussion discussion, User current, Set<Long> likedIds, boolean summary) {
        long commentCount = commentRepository.countByDiscussionId(discussion.getId());
        boolean liked = current != null && likedIds.contains(discussion.getId());
        User author = discussion.getAuthor();
        String authorName = author.getUsername() == null ? author.getName() : author.getUsername();
        return new DiscussionResponse(
                discussion.getId(),
                discussion.getTitle(),
                discussion.getContent(),
                discussion.getCategory(),
                author.getId(),
                authorName,
                authorName,
                discussion.getCreatedAt(),
                discussion.getLikeCount(),
                commentCount,
                liked);
    }

    private Set<Long> likedIds(User current) {
        if (current == null) {
            return Set.of();
        }
        return discussionLikeRepository.findLikedDiscussionIds(current.getId());
    }

    private List<Discussion> search(String category, String q) {
        if (category != null && q != null) {
            return discussionRepository.searchByCategoryAndText(category, q);
        }
        if (category != null) {
            return discussionRepository.findByCategory(category);
        }
        if (q != null) {
            return discussionRepository.searchText(q);
        }
        return discussionRepository.findAllWithAuthor();
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    public record DiscussionRequest(@NotBlank String title, @NotBlank String content, @NotBlank String category) {}

    public record DiscussionResponse(
            Long id,
            String title,
            String content,
            String category,
            Long authorId,
            String authorName,
            String author,
            Instant createdAt,
            int likeCount,
            long commentCount,
            boolean likedByCurrentUser) {}

    public record LikeResponse(int likeCount, boolean liked) {}
}
