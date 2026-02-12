package com.example.ems.service;

import com.example.ems.api.dto.DepartmentResponse;
import com.example.ems.api.dto.EmployeeRequest;
import com.example.ems.api.dto.EmployeeResponse;
import com.example.ems.api.dto.PageResponse;
import com.example.ems.api.error.BadRequestException;
import com.example.ems.api.error.NotFoundException;
import com.example.ems.domain.Department;
import com.example.ems.domain.Employee;
import com.example.ems.domain.EmployeeStatus;
import com.example.ems.repo.DepartmentRepository;
import com.example.ems.repo.EmployeeRepository;
import java.util.Optional;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmployeeService {
  private final EmployeeRepository employeeRepository;
  private final DepartmentRepository departmentRepository;

  public EmployeeService(EmployeeRepository employeeRepository, DepartmentRepository departmentRepository) {
    this.employeeRepository = employeeRepository;
    this.departmentRepository = departmentRepository;
  }

  @Transactional(readOnly = true)
  public PageResponse<EmployeeResponse> search(String q, EmployeeStatus status, Long departmentId, int page, int size) {
    int safePage = Math.max(page, 0);
    int safeSize = Math.min(Math.max(size, 5), 50);

    var pageable = PageRequest.of(safePage, safeSize, Sort.by("updatedAt").descending());
    var res = employeeRepository.search(normalize(q), status, departmentId, pageable);
    var items = res.getContent().stream().map(this::toResponse).toList();

    return new PageResponse<>(items, res.getNumber(), res.getSize(), res.getTotalElements(), res.getTotalPages());
  }

  @Transactional(readOnly = true)
  public EmployeeResponse get(long id) {
    Employee e = employeeRepository.findById(id).orElseThrow(() -> new NotFoundException("Employee not found"));
    return toResponse(e);
  }

  @Transactional
  public EmployeeResponse create(EmployeeRequest req) {
    if (employeeRepository.existsByEmailIgnoreCase(req.email().trim())) {
      throw new BadRequestException("Email already exists");
    }
    Employee e = new Employee();
    apply(e, req);
    e = employeeRepository.save(e);
    return toResponse(e);
  }

  @Transactional
  public EmployeeResponse update(long id, EmployeeRequest req) {
    Employee e = employeeRepository.findById(id).orElseThrow(() -> new NotFoundException("Employee not found"));
    String newEmail = req.email().trim();
    Optional<Employee> existing = employeeRepository.findByEmailIgnoreCase(newEmail);
    if (existing.isPresent() && !existing.get().getId().equals(e.getId())) {
      throw new BadRequestException("Email already exists");
    }
    apply(e, req);
    e = employeeRepository.save(e);
    return toResponse(e);
  }

  @Transactional
  public void delete(long id) {
    if (!employeeRepository.existsById(id)) {
      throw new NotFoundException("Employee not found");
    }
    employeeRepository.deleteById(id);
  }

  private void apply(Employee e, EmployeeRequest req) {
    e.setFirstName(req.firstName().trim());
    e.setLastName(req.lastName().trim());
    e.setEmail(req.email().trim());
    e.setPhone(req.phone() == null ? null : req.phone().trim());
    e.setJobTitle(req.jobTitle() == null ? null : req.jobTitle().trim());
    e.setSalary(req.salary());
    e.setHireDate(req.hireDate());
    e.setStatus(req.status());

    if (req.departmentId() == null) {
      e.setDepartment(null);
    } else {
      Department d = departmentRepository.findById(req.departmentId())
          .orElseThrow(() -> new BadRequestException("Invalid departmentId"));
      e.setDepartment(d);
    }
  }

  private EmployeeResponse toResponse(Employee e) {
    DepartmentResponse dep = null;
    if (e.getDepartment() != null) {
      dep = new DepartmentResponse(e.getDepartment().getId(), e.getDepartment().getName());
    }
    return new EmployeeResponse(
        e.getId(),
        e.getFirstName(),
        e.getLastName(),
        e.getEmail(),
        e.getPhone(),
        e.getJobTitle(),
        e.getSalary(),
        e.getHireDate(),
        e.getStatus(),
        dep,
        e.getCreatedAt(),
        e.getUpdatedAt()
    );
  }

  private String normalize(String s) {
    if (s == null) return null;
    String t = s.trim();
    return t.isEmpty() ? null : t;
  }
}

