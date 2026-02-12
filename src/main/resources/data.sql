insert into departments (id, name) values (1, 'Engineering');
insert into departments (id, name) values (2, 'HR');
insert into departments (id, name) values (3, 'Sales');
insert into departments (id, name) values (4, 'Finance');

insert into employees (id, first_name, last_name, email, phone, job_title, salary, hire_date, status, department_id, created_at, updated_at)
values (1, 'Asha', 'Kumar', 'asha.kumar@example.com', '+91-90000-00001', 'Software Engineer', 85000.00, '2024-06-15', 'ACTIVE', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

insert into employees (id, first_name, last_name, email, phone, job_title, salary, hire_date, status, department_id, created_at, updated_at)
values (2, 'Rahul', 'Sharma', 'rahul.sharma@example.com', '+91-90000-00002', 'HR Executive', 45000.00, '2023-02-10', 'ACTIVE', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

insert into employees (id, first_name, last_name, email, phone, job_title, salary, hire_date, status, department_id, created_at, updated_at)
values (3, 'Neha', 'Iyer', 'neha.iyer@example.com', '+91-90000-00003', 'Sales Manager', 65000.00, '2022-11-01', 'INACTIVE', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

