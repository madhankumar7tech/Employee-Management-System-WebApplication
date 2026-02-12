const API = {
  departments: "/api/departments",
  employees: "/api/employees",
};

const state = {
  page: 0,
  size: 10,
  q: "",
  status: "",
  departmentId: "",
  departments: [],
  lastPage: null,
};

const els = {};

function $(id) {
  return document.getElementById(id);
}

function money(n) {
  if (n === null || n === undefined || n === "") return "—";
  const num = Number(n);
  if (Number.isNaN(num)) return "—";
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(num);
}

function fmtDate(s) {
  if (!s) return "—";
  try {
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return s;
    return d.toLocaleDateString();
  } catch {
    return s;
  }
}

function escapeHtml(s) {
  return (s ?? "").toString().replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function toast(msg) {
  els.toastBody.textContent = msg;
  els.toastMeta.textContent = new Date().toLocaleTimeString();
  els.toast.show();
}

function setBusySaving(isBusy) {
  els.saveSpinner.classList.toggle("d-none", !isBusy);
  els.btnSave.disabled = isBusy;
}

function showFormError(message) {
  els.formError.textContent = message;
  els.formError.classList.remove("d-none");
}

function hideFormError() {
  els.formError.classList.add("d-none");
  els.formError.textContent = "";
}

async function apiFetch(url, options) {
  const res = await fetch(url, options);
  if (res.status === 204) return null;
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = typeof data === "object" && data && data.message ? data.message : `Request failed (${res.status})`;
    const fields = typeof data === "object" && data && data.fieldErrors ? data.fieldErrors : null;
    if (fields && Object.keys(fields).length) {
      const lines = Object.entries(fields).map(([k, v]) => `${k}: ${v}`);
      throw new Error([msg, ...lines].join("\n"));
    }
    throw new Error(msg);
  }
  return data;
}

async function loadDepartments() {
  const deps = await apiFetch(API.departments);
  state.departments = deps;

  const options = ['<option value="">All</option>']
    .concat(deps.map((d) => `<option value="${d.id}">${escapeHtml(d.name)}</option>`))
    .join("");
  els.departmentId.innerHTML = options;

  const optionsForm = ['<option value="">None</option>']
    .concat(deps.map((d) => `<option value="${d.id}">${escapeHtml(d.name)}</option>`))
    .join("");
  els.departmentIdForm.innerHTML = optionsForm;
}

function buildQuery() {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.status) params.set("status", state.status);
  if (state.departmentId) params.set("departmentId", state.departmentId);
  params.set("page", String(state.page));
  params.set("size", String(state.size));
  return params.toString();
}

function badgeStatus(status) {
  if (status === "ACTIVE") return '<span class="badge badge-status badge-active">Active</span>';
  return '<span class="badge badge-status badge-inactive">Inactive</span>';
}

function renderRows(items) {
  if (!items.length) {
    els.tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-5">No results</td></tr>`;
    return;
  }

  els.tbody.innerHTML = items
    .map((e) => {
      const full = `${escapeHtml(e.firstName)} ${escapeHtml(e.lastName)}`;
      const dep = e.department?.name ? escapeHtml(e.department.name) : "—";
      const title = e.jobTitle ? escapeHtml(e.jobTitle) : "—";
      const email = escapeHtml(e.email);
      const salary = money(e.salary);
      const hireDate = e.hireDate ? escapeHtml(fmtDate(e.hireDate)) : "—";
      return `
        <tr>
          <td>
            <div class="fw-semibold">${full}</div>
            <div class="text-muted small">${email}</div>
          </td>
          <td>${dep}</td>
          <td>${title}</td>
          <td>${badgeStatus(e.status)}</td>
          <td class="text-end">${salary}</td>
          <td>${hireDate}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="${e.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${e.id}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function updatePager(pageRes) {
  state.lastPage = pageRes;
  const { page, size, totalItems, totalPages } = pageRes;
  els.pageHint.textContent = `Page ${page + 1} / ${Math.max(totalPages, 1)}`;
  els.resultHint.textContent = `${totalItems} result(s) • showing ${size} per page`;
  els.btnPrev.disabled = page <= 0;
  els.btnNext.disabled = page >= totalPages - 1;
  els.statTotal.textContent = String(totalItems);
}

async function loadStatsQuick() {
  // quick counts by querying status filters; keeps backend simple
  const [active, inactive] = await Promise.all([
    apiFetch(`${API.employees}?status=ACTIVE&page=0&size=1`),
    apiFetch(`${API.employees}?status=INACTIVE&page=0&size=1`),
  ]);
  els.statActive.textContent = String(active.totalItems);
  els.statInactive.textContent = String(inactive.totalItems);
}

async function loadEmployees() {
  const q = buildQuery();
  const pageRes = await apiFetch(`${API.employees}?${q}`);
  renderRows(pageRes.items);
  updatePager(pageRes);
}

function openCreate() {
  hideFormError();
  els.employeeModalTitle.textContent = "Add employee";
  els.id.value = "";
  els.firstName.value = "";
  els.lastName.value = "";
  els.email.value = "";
  els.phone.value = "";
  els.jobTitle.value = "";
  els.salary.value = "";
  els.hireDate.value = "";
  els.statusForm.value = "ACTIVE";
  els.departmentIdForm.value = "";
  els.employeeModal.show();
}

async function openEdit(id) {
  hideFormError();
  const e = await apiFetch(`${API.employees}/${id}`);
  els.employeeModalTitle.textContent = "Edit employee";
  els.id.value = String(e.id);
  els.firstName.value = e.firstName ?? "";
  els.lastName.value = e.lastName ?? "";
  els.email.value = e.email ?? "";
  els.phone.value = e.phone ?? "";
  els.jobTitle.value = e.jobTitle ?? "";
  els.salary.value = e.salary ?? "";
  els.hireDate.value = e.hireDate ?? "";
  els.statusForm.value = e.status ?? "ACTIVE";
  els.departmentIdForm.value = e.department?.id ? String(e.department.id) : "";
  els.employeeModal.show();
}

function readForm() {
  const salaryRaw = els.salary.value?.trim();
  return {
    firstName: els.firstName.value.trim(),
    lastName: els.lastName.value.trim(),
    email: els.email.value.trim(),
    phone: els.phone.value.trim() || null,
    jobTitle: els.jobTitle.value.trim() || null,
    salary: salaryRaw ? Number(salaryRaw) : null,
    hireDate: els.hireDate.value || null,
    status: els.statusForm.value,
    departmentId: els.departmentIdForm.value ? Number(els.departmentIdForm.value) : null,
  };
}

async function saveEmployee() {
  hideFormError();
  setBusySaving(true);
  try {
    const payload = readForm();
    const id = els.id.value ? Number(els.id.value) : null;
    const opts = {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    };
    const url = id ? `${API.employees}/${id}` : API.employees;
    await apiFetch(url, opts);
    els.employeeModal.hide();
    toast(id ? "Employee updated" : "Employee created");
    await Promise.all([loadEmployees(), loadStatsQuick()]);
  } catch (e) {
    showFormError(e.message || "Failed to save");
  } finally {
    setBusySaving(false);
  }
}

async function deleteEmployee(id) {
  const ok = confirm("Delete this employee? This cannot be undone.");
  if (!ok) return;
  await apiFetch(`${API.employees}/${id}`, { method: "DELETE" });
  toast("Employee deleted");
  // if current page becomes empty, move back a page
  if (state.lastPage && state.lastPage.items.length === 1 && state.page > 0) state.page -= 1;
  await Promise.all([loadEmployees(), loadStatsQuick()]);
}

function bind() {
  els.btnAddEmployee.addEventListener("click", openCreate);
  els.btnSave.addEventListener("click", saveEmployee);
  els.btnRefresh.addEventListener("click", async () => {
    await Promise.all([loadDepartments(), loadEmployees(), loadStatsQuick()]);
    toast("Refreshed");
  });

  els.btnSearch.addEventListener("click", async () => {
    state.page = 0;
    state.q = els.q.value.trim();
    state.status = els.status.value;
    state.departmentId = els.departmentId.value;
    state.size = Number(els.size.value);
    await loadEmployees();
  });

  els.btnClear.addEventListener("click", async () => {
    els.q.value = "";
    els.status.value = "";
    els.departmentId.value = "";
    state.page = 0;
    state.q = "";
    state.status = "";
    state.departmentId = "";
    await loadEmployees();
  });

  els.q.addEventListener("keydown", async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      els.btnSearch.click();
    }
  });

  els.size.addEventListener("change", async () => {
    state.size = Number(els.size.value);
    state.page = 0;
    await loadEmployees();
  });

  els.btnPrev.addEventListener("click", async () => {
    state.page = Math.max(state.page - 1, 0);
    await loadEmployees();
  });
  els.btnNext.addEventListener("click", async () => {
    state.page = state.page + 1;
    await loadEmployees();
  });

  els.tbody.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.action === "edit") await openEdit(id);
    if (btn.dataset.action === "delete") await deleteEmployee(id);
  });
}

async function init() {
  Object.assign(els, {
    q: $("q"),
    status: $("status"),
    departmentId: $("departmentId"),
    size: $("size"),
    tbody: $("tbody"),
    btnPrev: $("btnPrev"),
    btnNext: $("btnNext"),
    pageHint: $("pageHint"),
    resultHint: $("resultHint"),
    btnSearch: $("btnSearch"),
    btnClear: $("btnClear"),
    btnAddEmployee: $("btnAddEmployee"),
    btnSave: $("btnSave"),
    btnRefresh: $("btnRefresh"),
    employeeModalTitle: $("employeeModalTitle"),
    employeeForm: $("employeeForm"),
    formError: $("formError"),
    saveSpinner: $("saveSpinner"),
    id: $("id"),
    firstName: $("firstName"),
    lastName: $("lastName"),
    email: $("email"),
    phone: $("phone"),
    jobTitle: $("jobTitle"),
    salary: $("salary"),
    hireDate: $("hireDate"),
    statusForm: $("statusForm"),
    departmentIdForm: $("departmentIdForm"),
    statTotal: $("statTotal"),
    statActive: $("statActive"),
    statInactive: $("statInactive"),
    toastBody: $("toastBody"),
    toastMeta: $("toastMeta"),
  });

  els.employeeModal = new bootstrap.Modal($("employeeModal"));
  els.toast = new bootstrap.Toast($("toast"), { delay: 2500 });

  bind();
  await loadDepartments();
  await Promise.all([loadEmployees(), loadStatsQuick()]);
}

document.addEventListener("DOMContentLoaded", init);

