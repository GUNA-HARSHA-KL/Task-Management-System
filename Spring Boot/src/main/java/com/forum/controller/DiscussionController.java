package com.forum.controller;

import com.forum.service.DiscussionService;
import com.forum.service.DiscussionService.DiscussionRequest;
import com.forum.service.DiscussionService.DiscussionResponse;
import com.forum.service.DiscussionService.LikeResponse;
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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/discussions")
public class DiscussionController {

    private final DiscussionService discussionService;

    public DiscussionController(DiscussionService discussionService) {
        this.discussionService = discussionService;
    }

    @GetMapping
    public List<DiscussionResponse> list(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestParam(required = false) String category, @RequestParam(required = false) String q) {
        return discussionService.list(authorization, category, q);
    }

    @GetMapping("/trending")
    public List<DiscussionResponse> trending(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        return discussionService.trending(authorization);
    }

    @GetMapping("/recommended")
    public List<DiscussionResponse> recommended(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        return discussionService.recommended(authorization);
    }

    @GetMapping("/{id}")
    public DiscussionResponse get(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        return discussionService.getById(authorization, id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DiscussionResponse create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody DiscussionRequest request) {
        return discussionService.create(authorization, request);
    }

    @PutMapping("/{id}")
    public DiscussionResponse update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id,
            @Valid @RequestBody DiscussionRequest request) {
        return discussionService.update(authorization, id, request);
    }

    @DeleteMapping("/{id}")
    public MessageResponse delete(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        discussionService.delete(authorization, id);
        return new MessageResponse("Discussion deleted");
    }

    @PostMapping("/{id}/like")
    public LikeResponse like(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        return discussionService.toggleLike(authorization, id);
    }
}
