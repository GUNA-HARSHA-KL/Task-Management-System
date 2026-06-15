package com.forum.config;

import com.forum.model.Category;
import com.forum.model.Discussion;
import com.forum.repository.CategoryRepository;
import com.forum.repository.DiscussionRepository;
import com.forum.model.Role;
import com.forum.model.User;
import com.forum.repository.UserRepository;
import com.forum.service.CategoryService;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final String ADMIN_EMAIL = "admin@example.com";
    private static final String ADMIN_PASSWORD = "admin1234";
    private static final String DEMO_EMAIL = "demo@example.com";
    private static final String DEMO_PASSWORD = "demo1234";

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final DiscussionRepository discussionRepository;
    private final PasswordEncoder passwordEncoder;

        public DataSeeder(
                        UserRepository userRepository,
                        CategoryRepository categoryRepository,
                        DiscussionRepository discussionRepository,
                        PasswordEncoder passwordEncoder) {
                this.userRepository = userRepository;
                this.categoryRepository = categoryRepository;
                this.discussionRepository = discussionRepository;
                this.passwordEncoder = passwordEncoder;
        }

    @Override
    @Transactional
    public void run(String... args) {
        CategoryService.DEFAULT_CATEGORIES.forEach(
                name -> {
                    if (!categoryRepository.existsByNameIgnoreCase(name)) {
                        categoryRepository.save(new Category(name));
                    }
                });

        ensureUser("admin", ADMIN_EMAIL, "Forum Admin", ADMIN_PASSWORD, Role.ADMIN);
        User demo = ensureUser("demo", DEMO_EMAIL, "Demo User", DEMO_PASSWORD, Role.USER);

        if (discussionRepository.count() == 0) {
            seedDiscussions(demo);
        }
    }

    private User ensureUser(
            String username, String email, String name, String password, Role role) {
        return userRepository
                .findByEmailIgnoreCase(email)
                .orElseGet(
                        () -> {
                            User user = new User();
                            user.setUsername(username);
                            user.setEmail(email);
                            user.setName(name);
                            user.setPasswordHash(passwordEncoder.encode(password));
                            user.setRole(role);
                            return userRepository.save(user);
                        });
    }

    private void seedDiscussions(User author) {
        List<DiscussionSeed> samples =
                List.of(
                        new DiscussionSeed(
                                "Best practices for modern web APIs",
                                "What patterns do you use for versioning, error handling, and "
                                        + "documentation when building REST or GraphQL APIs?",
                                "Technology"),
                        new DiscussionSeed(
                                "How do you stay motivated while learning online?",
                                "Share tips for balancing coursework, projects, and self-study "
                                        + "when most of your learning happens remotely.",
                                "Education"),
                        new DiscussionSeed(
                                "Favorite team sports to watch or play",
                                "Which sports keep you active or glued to the screen? "
                                        + "Tell us why and what you've learned from them.",
                                "Sports"),
                        new DiscussionSeed(
                                "Python vs JavaScript for backend services",
                                "For small to medium services, which language do you reach for "
                                        + "first and what trade-offs matter most to you?",
                                "Programming"));

        for (DiscussionSeed sample : samples) {
            Discussion discussion = new Discussion();
            discussion.setTitle(sample.title());
            discussion.setContent(sample.content());
            discussion.setCategory(sample.category());
            discussion.setAuthor(author);
            discussionRepository.save(discussion);
        }
    }

    private record DiscussionSeed(String title, String content, String category) {}
}
