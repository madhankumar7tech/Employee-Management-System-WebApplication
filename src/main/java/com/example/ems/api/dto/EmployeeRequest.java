package com.example.ems.api.dto;

import com.example.ems.domain.EmployeeStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record EmployeeRequest(
    @NotBlank @Size(max = 60) String firstName,
    @NotBlank @Size(max = 60) String lastName,
    @NotBlank @Email @Size(max = 120) String email,
    @Size(max = 30) String phone,
    @Size(max = 80) String jobTitle,
    @PositiveOrZero BigDecimal salary,
    LocalDate hireDate,
    @NotNull EmployeeStatus status,
    Long departmentId
) {}

