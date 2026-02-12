package com.example.ems.service;

import com.example.ems.api.dto.DepartmentRequest;
import com.example.ems.api.dto.DepartmentResponse;
import com.example.ems.api.error.BadRequestException;
import com.example.ems.api.error.NotFoundException;
import com.example.ems.domain.Department;
import com.example.ems.repo.DepartmentRepository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DepartmentService {
  private final DepartmentRepository departmentRepository;

  public DepartmentService(DepartmentRepository departmentRepository) {
    this.departmentRepository = departmentRepository;
  }

  @Transactional(readOnly = true)
  public List<DepartmentResponse> list() {
    return departmentRepository.findAll(Sort.by("name").ascending())
        .stream()
        .map(d -> new DepartmentResponse(d.getId(), d.getName()))
        .toList();
  }

  @Transactional
  public DepartmentResponse create(DepartmentRequest req) {
    if (departmentRepository.existsByNameIgnoreCase(req.name().trim())) {
      throw new BadRequestException("Department name already exists");
    }
    Department d = new Department();
    d.setName(req.name().trim());
    d = departmentRepository.save(d);
    return new DepartmentResponse(d.getId(), d.getName());
  }

  @Transactional
  public DepartmentResponse update(long id, DepartmentRequest req) {
    Department d = departmentRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Department not found"));

    String newName = req.name().trim();
    if (!d.getName().equalsIgnoreCase(newName) && departmentRepository.existsByNameIgnoreCase(newName)) {
      throw new BadRequestException("Department name already exists");
    }
    d.setName(newName);
    d = departmentRepository.save(d);
    return new DepartmentResponse(d.getId(), d.getName());
  }

  @Transactional
  public void delete(long id) {
    if (!departmentRepository.existsById(id)) {
      throw new NotFoundException("Department not found");
    }
    departmentRepository.deleteById(id);
  }
}

