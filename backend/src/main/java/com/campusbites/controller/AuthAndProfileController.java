package com.campusbites.controller;

import com.campusbites.dto.Dtos.*;
import com.campusbites.repository.CollegeRepository;
import com.campusbites.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthAndProfileController {
    private final AuthService authService;
    private final CollegeRepository collegeRepository;

    public AuthAndProfileController(AuthService authService, CollegeRepository collegeRepository) {
        this.authService = authService;
        this.collegeRepository = collegeRepository;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "service", "campusbites-backend", "mode", "DEMO_READY");
    }

    @GetMapping("/colleges")
    public List<CollegeDto> colleges() {
        return collegeRepository.findAll().stream().map(CollegeDto::from).toList();
    }

    @PostMapping("/auth/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @PostMapping("/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @PostMapping("/auth/demo-login")
    public AuthResponse demoLogin(@Valid @RequestBody DemoLoginRequest req) {
        return authService.demoLogin(req);
    }

    @GetMapping("/auth/demo-accounts")
    public List<StudentDto> demoAccounts() {
        return authService.listDemoAccounts();
    }
}
