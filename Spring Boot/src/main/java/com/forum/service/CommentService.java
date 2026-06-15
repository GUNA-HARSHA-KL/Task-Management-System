package com.forum.service;

import com.forum.model.Comment;
import com.forum.model.Discussion;
import com.forum.model.User;
import com.forum.repository.CommentRepository;
import com.forum.repository.DiscussionRepository;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final DiscussionRepository discussionRepository;
    private final UserService userService;

    public CommentService(
            CommentRepository commentRepository,
            DiscussionRepository discussionRepository,
            UserService userService) {
        this.commentRepository = commentRepository;
        this.discussionRepository = discussionRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> listByDiscussion(Long discussionId) {
        ensureDiscussionExists(discussionId);
        return commentRepository.findTopLevelByDiscussionId(discussionId).stream()
                .map(this::toTree)
                .toList();
    }

    @Transactional
    public CommentResponse createOnDiscussion(String authorization, Long discussionId, CommentRequest request) {
        Discussion discussion =
                discussionRepository
                        .findById(discussionId)
                        .orElseThrow(
                                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Discussion not found"));
        User author = userService.currentUser(authorization);
        Comment comment = new Comment();
        comment.setDiscussion(discussion);
        comment.setAuthor(author);
        comment.setContent(request.content().trim());
        commentRepository.save(comment);
        return toDto(comment, List.of());
    }

    @Transactional
    public CommentResponse createReply(String authorization, Long parentId, CommentRequest request) {
        Comment parent =
                commentRepository
                        .findById(parentId)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));
        if (parent.getParent() != null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Replies can only be added to top-level comments");
        }
        User author = userService.currentUser(authorization);
        Comment reply = new Comment();
        reply.setDiscussion(parent.getDiscussion());
        reply.setAuthor(author);
        reply.setContent(request.content().trim());
        reply.setParent(parent);
        commentRepository.save(reply);
        return toDto(reply, List.of());
    }

    @Transactional
    public CommentResponse update(String authorization, Long id, CommentRequest request) {
        Comment comment = loadForWrite(authorization, id);
        comment.setContent(request.content().trim());
        return toDto(comment, List.of());
    }

    @Transactional
    public void delete(String authorization, Long id) {
        Comment comment = loadForWrite(authorization, id);
        commentRepository.delete(comment);
    }

    private Comment loadForWrite(String authorization, Long id) {
        Comment comment =
                commentRepository
                        .findById(id)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));
        User current = userService.currentUser(authorization);
        boolean isAdmin = current.isAdmin();
        boolean isOwner = comment.getAuthor().getId().equals(current.getId());
        if (!isAdmin && !isOwner) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only modify your own comments");
        }
        return comment;
    }

    private CommentResponse toTree(Comment comment) {
        List<CommentResponse> replies =
                commentRepository.findRepliesByParentId(comment.getId()).stream()
                        .map(r -> toDto(r, List.of()))
                        .toList();
        return toDto(comment, replies);
    }

    private CommentResponse toDto(Comment comment, List<CommentResponse> replies) {
        User author = comment.getAuthor();
        String authorName = author.getUsername() == null ? author.getName() : author.getUsername();
        return new CommentResponse(
                comment.getId(),
                comment.getContent(),
                author.getId(),
                authorName,
                authorName,
                comment.getCreatedAt(),
                replies);
    }

    private void ensureDiscussionExists(Long discussionId) {
        if (!discussionRepository.existsById(discussionId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Discussion not found");
        }
    }

    public record CommentRequest(@NotBlank String content) {}

    public record CommentResponse(
            Long id,
            String content,
            Long authorId,
            String authorName,
            String author,
            Instant createdAt,
            List<CommentResponse> replies) {}
}
