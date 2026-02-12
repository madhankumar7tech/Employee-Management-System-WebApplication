package com.example.ems.api.dto;

import com.example.ems.domain.EmployeeStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record EmployeeResponse(
    Long id,
    String firstName,
    String lastName,
    String email,
    String phone,
    String jobTitle,
    BigDecimal salary,
    LocalDate hireDate,
    EmployeeStatus status,
    DepartmentResponse department,
    Instant createdAt,
    Instant updatedAt
) {}

