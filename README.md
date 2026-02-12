# Employee Management System

Full stack **Employee Management System** built with:

- Frontend: **HTML + CSS + JavaScript** (served from Spring Boot)
- Backend: **Java + Spring Boot** (REST API)
- DB: **H2 (in-memory)** using Spring Data JPA

## Features

- Employee CRUD (Create / Read / Update / Delete)
- Search + filter by **department** and **status**
- Pagination
- Friendly UI (responsive, modal form, toasts)
- Validation + clean error responses

## Run locally

From this folder:

```bash
mvn spring-boot:run
```

Then open:

- App UI: `http://localhost:8080/`
- H2 console: `http://localhost:8080/h2`
  - JDBC URL: `jdbc:h2:mem:emsdb`
  - User: `sa`
  - Password: (empty)

## API (quick)

- `GET /api/departments`
- `POST /api/departments`
- `PUT /api/departments/{id}`
- `DELETE /api/departments/{id}`

- `GET /api/employees?q=&status=&departmentId=&page=0&size=10`
- `GET /api/employees/{id}`
- `POST /api/employees`
- `PUT /api/employees/{id}`
- `DELETE /api/employees/{id}`

