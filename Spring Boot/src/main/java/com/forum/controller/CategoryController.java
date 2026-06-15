package com.forum.controller;

import com.forum.service.CategoryService;
import com.forum.service.CategoryService.CategoryResponse;
import com.forum.service.UserService.MessageResponse;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> list() {
        return categoryService.listAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryResponse create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody Map<String, @NotBlank String> body) {
        return categoryService.create(authorization, body.get("name"));
    }

    @PutMapping("/{id}")
    public CategoryResponse update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id,
            @RequestBody Map<String, @NotBlank String> body) {
        return categoryService.update(authorization, id, body.get("name"));
    }

    @DeleteMapping("/{id}")
    public MessageResponse delete(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        categoryService.delete(authorization, id);
        return new MessageResponse("Category deleted");
    }
}
