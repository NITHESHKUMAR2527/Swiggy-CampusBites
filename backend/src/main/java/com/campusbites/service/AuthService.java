package com.campusbites.service;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.*;
import com.campusbites.exception.ApiException;
import com.campusbites.repository.CollegeRepository;
import com.campusbites.repository.RewardRepository;
import com.campusbites.repository.StudentRepository;
import com.campusbites.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class AuthService {
    private static final List<String> AVATAR_COLORS = List.of("#FC8019", "#2563EB", "#16A34A", "#9333EA", "#DC2626", "#0D9488", "#D97706");

    private final StudentRepository studentRepository;
    private final CollegeRepository collegeRepository;
    private final RewardRepository rewardRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            StudentRepository studentRepository,
            CollegeRepository collegeRepository,
            RewardRepository rewardRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.studentRepository = studentRepository;
        this.collegeRepository = collegeRepository;
        this.rewardRepository = rewardRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (studentRepository.existsByEmailIgnoreCase(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        College college = collegeRepository.findById(req.collegeId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected college not found."));

        Student s = new Student();
        s.setName(req.name().trim());
        s.setEmail(req.email().trim().toLowerCase());
        s.setPasswordHash(passwordEncoder.encode(req.password()));
        s.setCollege(college);
        s.setDepartment(req.department().trim());
        s.setYearOfStudy(req.yearOfStudy().trim());
        s.setRole(Enums.Role.STUDENT);
        s.setRewardPoints(25);
        s.setTotalMoneySaved(BigDecimal.ZERO);
        s.setReferralCode("CB-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        s.setDemoAccount(false);
        s.setAvatarColor(AVATAR_COLORS.get((int) (Math.abs(req.email().hashCode()) % AVATAR_COLORS.size())));

        Student saved = studentRepository.save(s);
        rewardRepository.save(new Reward(
                saved, "WELCOME_BONUS", "Welcome to CampusBites!",
                "Simulated starter bonus for creating a student account.",
                25, Enums.RewardType.ACHIEVEMENT
        ));

        String token = jwtService.generateToken(saved.getId(), saved.getEmail(), saved.getRole().name());
        return new AuthResponse(token, StudentDto.from(saved), false, "Authenticated with JWT + BCrypt.");
    }

    public AuthResponse login(LoginRequest req) {
        Student s = studentRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!passwordEncoder.matches(req.password(), s.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        String token = jwtService.generateToken(s.getId(), s.getEmail(), s.getRole().name());
        String notice = s.isDemoAccount()
                ? "Demo account login (simulated hackathon authentication)."
                : "Authenticated with JWT + BCrypt.";
        return new AuthResponse(token, StudentDto.from(s), s.isDemoAccount(), notice);
    }

    public AuthResponse demoLogin(DemoLoginRequest req) {
        Student s = studentRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Demo account not found."));
        if (!s.isDemoAccount()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Demo login is only permitted for pre-seeded demo accounts.");
        }
        String token = jwtService.generateToken(s.getId(), s.getEmail(), s.getRole().name());
        return new AuthResponse(
                token,
                StudentDto.from(s),
                true,
                "DEMO AUTH: Instant passwordless hackathon login. Not for production use."
        );
    }

    public Student getCurrentStudentOrDefault() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof Student s) {
            return studentRepository.findById(s.getId()).orElse(s);
        }
        return studentRepository.findByEmailIgnoreCase("nithi@campusbites.demo")
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Please sign in first."));
    }

    public Student requireAuthenticatedStudent() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof Student s) {
            return studentRepository.findById(s.getId()).orElse(s);
        }
        throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required. Please sign in.");
    }

    public List<StudentDto> listDemoAccounts() {
        return studentRepository.findByDemoAccountTrue().stream().map(StudentDto::from).toList();
    }
}
