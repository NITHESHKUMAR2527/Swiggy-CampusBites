package com.campusbites.controller;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.College;
import com.campusbites.entity.Student;
import com.campusbites.exception.ApiException;
import com.campusbites.repository.CollegeRepository;
import com.campusbites.repository.StudentRepository;
import com.campusbites.service.AuthService;
import com.campusbites.service.RewardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class StudentAndRewardController {
    private final AuthService authService;
    private final StudentRepository studentRepository;
    private final CollegeRepository collegeRepository;
    private final RewardService rewardService;

    public StudentAndRewardController(
            AuthService authService,
            StudentRepository studentRepository,
            CollegeRepository collegeRepository,
            RewardService rewardService
    ) {
        this.authService = authService;
        this.studentRepository = studentRepository;
        this.collegeRepository = collegeRepository;
        this.rewardService = rewardService;
    }

    @GetMapping("/students/profile")
    public StudentDto getProfile() {
        return StudentDto.from(authService.getCurrentStudentOrDefault());
    }

    @PutMapping("/students/profile")
    public StudentDto updateProfile(@Valid @RequestBody UpdateProfileRequest req) {
        Student s = authService.getCurrentStudentOrDefault();
        College college = collegeRepository.findById(req.collegeId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "College not found."));
        s.setName(req.name().trim());
        s.setCollege(college);
        s.setDepartment(req.department().trim());
        s.setYearOfStudy(req.yearOfStudy().trim());
        return StudentDto.from(studentRepository.save(s));
    }

    @GetMapping("/rewards")
    public RewardsSummaryResponse getRewards() {
        return rewardService.getSummary(authService.getCurrentStudentOrDefault());
    }

    @GetMapping("/rewards/history")
    public List<RewardDto> getRewardHistory() {
        return rewardService.getSummary(authService.getCurrentStudentOrDefault()).history();
    }
}
