package com.forum.controller;

import com.forum.service.CommentService;
import com.forum.service.CommentService.CommentRequest;
import com.forum.service.CommentService.CommentResponse;
import com.forum.service.UserService.MessageResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/api/discussions/{discussionId}/comments")
    public List<CommentResponse> list(@PathVariable Long discussionId) {
        return commentService.listByDiscussion(discussionId);
    }

    @PostMapping("/api/discussions/{discussionId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long discussionId,
            @Valid @RequestBody CommentRequest request) {
        return commentService.createOnDiscussion(authorization, discussionId, request);
    }

    @PostMapping("/api/comments/{commentId}/replies")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse reply(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long commentId,
            @Valid @RequestBody CommentRequest request) {
        return commentService.createReply(authorization, commentId, request);
    }

    @PutMapping("/api/comments/{id}")
    public CommentResponse update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id,
            @Valid @RequestBody CommentRequest request) {
        return commentService.update(authorization, id, request);
    }

    @DeleteMapping("/api/comments/{id}")
    public MessageResponse delete(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        commentService.delete(authorization, id);
        return new MessageResponse("Comment deleted");
    }
}
