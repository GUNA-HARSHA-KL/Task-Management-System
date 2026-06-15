package com.forum.controller;

import com.forum.service.UserService;
import com.forum.service.UserService.AuthResponse;
import com.forum.service.UserService.CreateUserRequest;
import com.forum.service.UserService.LoginRequest;
import com.forum.service.UserService.MessageResponse;
import com.forum.service.UserService.RegisterRequest;
import com.forum.service.UserService.UserResponse;
import com.forum.service.UserService.UserUpdateRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/api/auth/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return userService.register(request);
    }

    @PostMapping("/api/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return userService.login(request);
    }

    @GetMapping("/api/auth/profile")
    public UserResponse profile(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return userService.profile(authorization);
    }

    @GetMapping("/api/users")
    public List<UserResponse> list(@RequestHeader(value = "Authorization", required = false) String authorization) {
        return userService.listAll(authorization);
    }

    @PostMapping("/api/users")
    public UserResponse create(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @Valid @RequestBody CreateUserRequest request) {
        return userService.create(authorization, request);
    }

    @GetMapping("/api/users/{id}")
    public UserResponse get(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        return userService.getById(authorization, id);
    }

    @PutMapping("/api/users/{id}")
    public UserResponse update(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateRequest request) {
        return userService.update(authorization, id, request);
    }

    @DeleteMapping("/api/users/{id}")
    public MessageResponse delete(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long id) {
        userService.delete(authorization, id);
        return new MessageResponse("User deleted");
    }
}
