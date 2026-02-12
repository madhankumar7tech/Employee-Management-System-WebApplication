package com.example.ems.api;

import com.example.ems.api.dto.EmployeeRequest;
import com.example.ems.api.dto.EmployeeResponse;
import com.example.ems.api.dto.PageResponse;
import com.example.ems.domain.EmployeeStatus;
import com.example.ems.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {
  private final EmployeeService employeeService;

  public EmployeeController(EmployeeService employeeService) {
    this.employeeService = employeeService;
  }

  @GetMapping
  public PageResponse<EmployeeResponse> search(
      @RequestParam(required = false) String q,
      @RequestParam(required = false) EmployeeStatus status,
      @RequestParam(required = false) Long departmentId,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size
  ) {
    return employeeService.search(q, status, departmentId, page, size);
  }

  @GetMapping("/{id}")
  public EmployeeResponse get(@PathVariable long id) {
    return employeeService.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public EmployeeResponse create(@Valid @RequestBody EmployeeRequest req) {
    return employeeService.create(req);
  }

  @PutMapping("/{id}")
  public EmployeeResponse update(@PathVariable long id, @Valid @RequestBody EmployeeRequest req) {
    return employeeService.update(id, req);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable long id) {
    employeeService.delete(id);
  }
}

