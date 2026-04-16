// ==============================
// Company Model
// ==============================
export const mapCompany = (company = {}) => ({
  id: company.id ?? null,
  name: company.name ?? "",
  address: company.address ?? "",
  contactNo: company.contactNo ?? "",
  email: company.email ?? "",
});

// ==============================
// Permission Model
// ==============================
export const mapPermission = (p = {}) => ({
  resourceId: p.resourceId ?? null,
  resourceName: p.resourceName ?? "",
  add: p.add ?? false,
  readOnly: p.readOnly ?? false,
  edit: p.edit ?? false,
  delete: p.delete ?? false,
  print: p.print ?? false,
});

// ==============================
// User Model
// ==============================
export const mapUser = (user = {}) => ({
  id: user.id ?? null,
  username: user.username ?? "",
  email: user.email ?? "",
  roleId: user.roleId ?? null,
  roleName: user.roleName ?? "",
  status: user.status ?? false,
  createdByName: user.createdByName ?? "",

  // 🔥 Relations
  companies: Array.isArray(user.companies)
    ? user.companies.map(mapCompany)
    : [],

  roles: Array.isArray(user.roles) ? user.roles : [],

  permissions: Array.isArray(user.permissions)
    ? user.permissions.map(mapPermission)
    : [],

  // 🔥 UI Friendly Fields
  companyNames: Array.isArray(user.companies)
    ? user.companies.map((c) => c.name).join(", ")
    : "No Company",

  roleText: Array.isArray(user.roles) && user.roles.length
    ? user.roles.join(", ")
    : user.roleName || "",

  statusText: user.status ? "Active" : "Inactive",
});

// ==============================
// Pagination Model
// ==============================
export const mapPagination = (data = {}) => ({
  current_page: data.pageNumber ?? 1,
  last_page: data.totalPages ?? 1,
  per_page: data.pageSize ?? 10,
  total: data.totalCount ?? 0,
  has_next: data.hasNextPage ?? false,
  has_prev: data.hasPreviousPage ?? false,
});

// ==============================
// Main Response Mapper
// ==============================
export const mapUserResponse = (res = {}) => {
  // 🔥 handle axios response OR direct data
  const root = res.data ? res.data : res;
  const data = root.data ?? {};

  return {
    users: Array.isArray(data.items)
      ? data.items.map(mapUser)
      : [],

    pagination: mapPagination(data),
  };
};