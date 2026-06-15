package com.forum.service;

import com.forum.model.Category;
import com.forum.repository.CategoryRepository;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CategoryService {

    public static final Set<String> DEFAULT_CATEGORIES =
            Set.of("Technology", "Education", "Sports", "Programming");

    private final CategoryRepository categoryRepository;
    private final UserService userService;

    public CategoryService(CategoryRepository categoryRepository, UserService userService) {
        this.categoryRepository = categoryRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listAll() {
        return categoryRepository.findAll().stream()
                .map(c -> new CategoryResponse(c.getId(), c.getName()))
                .toList();
    }

    public void validateCategoryName(String category) {
        if (category == null || category.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category is required");
        }
        boolean exists = categoryRepository.existsByNameIgnoreCase(category.trim());
        if (!exists) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid category. Must be one of: "
                            + String.join(", ", DEFAULT_CATEGORIES));
        }
    }

    @Transactional
    public CategoryResponse create(String authorization, String name) {
        userService.ensureAdmin(userService.currentUser(authorization));
        String trimmed = requireName(name);
        if (categoryRepository.existsByNameIgnoreCase(trimmed)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category already exists");
        }
        Category category = categoryRepository.save(new Category(trimmed));
        return new CategoryResponse(category.getId(), category.getName());
    }

    @Transactional
    public CategoryResponse update(String authorization, Long id, String name) {
        userService.ensureAdmin(userService.currentUser(authorization));
        String trimmed = requireName(name);
        Category category =
                categoryRepository
                        .findById(id)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        categoryRepository
                .findByNameIgnoreCase(trimmed)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category already exists");
                });
        category.setName(trimmed);
        return new CategoryResponse(category.getId(), category.getName());
    }

    @Transactional
    public void delete(String authorization, Long id) {
        userService.ensureAdmin(userService.currentUser(authorization));
        if (!categoryRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found");
        }
        categoryRepository.deleteById(id);
    }

    private static String requireName(String name) {
        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category name is required");
        }
        return name.trim();
    }

    public record CategoryResponse(Long id, String name) {}
}
