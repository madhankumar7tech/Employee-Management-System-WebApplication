package com.example.ems.repo;

import com.example.ems.domain.Employee;
import com.example.ems.domain.EmployeeStatus;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
  Optional<Employee> findByEmailIgnoreCase(String email);
  boolean existsByEmailIgnoreCase(String email);

  @Query("""
      select e from Employee e
      left join e.department d
      where (:q is null or :q = '' or
            lower(e.firstName) like lower(concat('%', :q, '%')) or
            lower(e.lastName) like lower(concat('%', :q, '%')) or
            lower(e.email) like lower(concat('%', :q, '%')) or
            lower(e.jobTitle) like lower(concat('%', :q, '%')) or
            lower(d.name) like lower(concat('%', :q, '%')))
        and (:status is null or e.status = :status)
        and (:departmentId is null or d.id = :departmentId)
      """)
  Page<Employee> search(
      @Param("q") String q,
      @Param("status") EmployeeStatus status,
      @Param("departmentId") Long departmentId,
      Pageable pageable
  );
}

