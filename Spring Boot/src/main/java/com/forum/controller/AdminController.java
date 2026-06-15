package com.forum.controller;

import com.forum.repository.CommentRepository;
import com.forum.repository.DiscussionLikeRepository;
import com.forum.repository.DiscussionRepository;
import com.forum.repository.UserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final DiscussionRepository discussionRepository;
    private final CommentRepository commentRepository;
    private final DiscussionLikeRepository discussionLikeRepository;

    public AdminController(UserRepository userRepository,
                           DiscussionRepository discussionRepository,
                           CommentRepository commentRepository,
                           DiscussionLikeRepository discussionLikeRepository) {
        this.userRepository = userRepository;
        this.discussionRepository = discussionRepository;
        this.commentRepository = commentRepository;
        this.discussionLikeRepository = discussionLikeRepository;
    }

    @GetMapping("/stats")
    public DashboardStats stats() {
        return new DashboardStats(
                userRepository.count(),
                discussionRepository.count(),
                commentRepository.count(),
                discussionLikeRepository.count()
        );
    }

    public record DashboardStats(long totalUsers, long totalPosts, long totalComments, long totalLikes) {}
}
