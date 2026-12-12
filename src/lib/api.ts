const API_BASE = "http://localhost:4000/api";

export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Login failed");
  }

  return res.json();
}

// Helper: get auth headers with the stored token
function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// Staff: get all service requests
export async function getServiceRequests() {
  const res = await fetch(`${API_BASE}/service-requests`, {
    headers: authHeaders(),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to load requests");
  }

  return res.json();
}
// Employee: get my assigned clients
export async function getMyClients() {
  const res = await fetch(`${API_BASE}/my/clients`, { headers: authHeaders() });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to load clients");
  return res.json();
}

// Download a document (returns a blob we can save)
export async function downloadDocument(docId: string, fileName: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/service-requests/documents/${docId}/download`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    throw new Error("Failed to download document");
  }

  // Turn the response into a downloadable file
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

// Update a request's status
export async function updateStatus(requestId: string, status: string) {
  const res = await fetch(`${API_BASE}/service-requests/${requestId}/status`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to update status");
  }

  return res.json();
}

// Upload an acknowledgement file to a request
export async function uploadAcknowledgement(requestId: string, file: File, referenceNo?: string) {
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("file", file);
  if (referenceNo) formData.append("referenceNo", referenceNo);

  const res = await fetch(`${API_BASE}/service-requests/${requestId}/acknowledgement`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }, // NOTE: no Content-Type here
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to upload acknowledgement");
  }

  return res.json();
}

// Client: get my own requests
export async function getMyRequests() {
  const res = await fetch(`${API_BASE}/service-requests/mine`, {
    headers: authHeaders(),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to load your requests");
  }

  return res.json();
}

// Client: download the acknowledgement for a request
export async function downloadAcknowledgement(requestId: string, fileName: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_BASE}/service-requests/${requestId}/acknowledgement/download`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error("Failed to download acknowledgement");

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

// Client: create a new service request
// Client: get the list of acts and services for the checkbox form
export async function getServices() {
  const res = await fetch(`${API_BASE}/service-requests/services`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to load services");
  return res.json();
}

// Client: upload a document to one of their requests
export async function uploadDocument(requestId: string, file: File) {
  const token = localStorage.getItem("token");

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/service-requests/${requestId}/documents`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }, // no Content-Type — browser sets it for FormData
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to upload document");
  }

  return res.json();
}

// Admin: get all employees
export async function getEmployees() {
  const res = await fetch(`${API_BASE}/employees`, { headers: authHeaders() });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to load employees");
  return res.json();
}

// Admin: create a new employee
export async function createEmployee(data: {
  email: string; password: string; name: string;
  phone?: string; designation?: string; department?: string;
}) {
  const res = await fetch(`${API_BASE}/employees`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to create employee");
  return res.json();
}

// Admin: deactivate an employee
export async function deactivateEmployee(id: string) {
  const res = await fetch(`${API_BASE}/employees/${id}/deactivate`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to deactivate");
  return res.json();
}

// Log out: clear stored auth and return to login
export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/login";
}

// Admin: reactivate an employee
export async function reactivateEmployee(id: string) {
  const res = await fetch(`${API_BASE}/employees/${id}/reactivate`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to reactivate");
  return res.json();
}

// Admin: one employee with his clients and completed work
export async function getEmployee(id: string) {
  const res = await fetch(`${API_BASE}/employees/${id}`, { headers: authHeaders() });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to load employee");
  return res.json();
}

// Admin: all clients
export async function getClients() {
  const res = await fetch(`${API_BASE}/clients`, { headers: authHeaders() });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to load clients");
  return res.json();
}

// Admin: assign an employee to a client
export async function assignEmployee(clientId: string, employeeId: string) {
  const res = await fetch(`${API_BASE}/clients/${clientId}/assignments`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ employeeId }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to assign");
  return res.json();
}

// Admin: remove an employee from a client
export async function unassignEmployee(clientId: string, employeeId: string) {
  const res = await fetch(`${API_BASE}/clients/${clientId}/assignments/${employeeId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to remove");
  return res.json();
}

// Admin: one client with his requests and assigned employees
export async function getClient(id: string) {
  const res = await fetch(`${API_BASE}/clients/${id}`, { headers: authHeaders() });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to load client");
  return res.json();
}

// Admin: create a client (optionally with employees assigned)
export async function createClient(data: {
  name: string; email: string; password: string;
  companyName?: string; phone?: string; employeeIds?: string[];
}) {
  const res = await fetch(`${API_BASE}/clients`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to create client");
  return res.json();
}

// Anyone allowed: read a request's messages
export async function getMessages(requestId: string) {
  const res = await fetch(`${API_BASE}/service-requests/${requestId}/messages`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to load messages");
  return res.json();
}

// Anyone allowed: send a message on a request
export async function sendMessage(requestId: string, body: string) {
  const res = await fetch(`${API_BASE}/service-requests/${requestId}/messages`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ body }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to send message");
  return res.json();
}

// Admin: add agreed services to a client (one request per service)
export async function addServicesToClient(clientId: string, serviceIds: string[], notes: string, dueDate?: string) {
  const res = await fetch(`${API_BASE}/clients/${clientId}/requests`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ serviceIds, notes, dueDate: dueDate || undefined }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to add services");
  return res.json();
}

// Admin: change or remove a request's deadline
export async function changeDueDate(requestId: string, dueDate: string | null) {
  const res = await fetch(`${API_BASE}/service-requests/${requestId}/due-date`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ dueDate }),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to change deadline");
  return res.json();
}

// Admin: start a recurring service for a client
export async function startRecurring(clientId: string, data: {
  serviceId: string; frequency: string; startMonth: string; dueDay: number; notes?: string;
}) {
  const res = await fetch(`${API_BASE}/clients/${clientId}/recurring`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to start recurring service");
  return res.json();
}

// Admin: stop a recurring service
export async function stopRecurring(clientId: string, planId: string) {
  const res = await fetch(`${API_BASE}/clients/${clientId}/recurring/${planId}/stop`, {
    method: "PATCH",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to stop");
  return res.json();
}

// Reports: one helper, three wrappers
async function getReport(path: string, month: string) {
  const res = await fetch(`${API_BASE}/reports/monthly/${path}?month=${month}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await res.json()).error || "Failed to load report");
  return res.json();
}

export const getMyMonthlyReport = (month: string) => getReport("mine", month);
export const getEmployeeMonthlyReport = (month: string) => getReport("me", month);
export const getTeamMonthlyReport = (month: string) => getReport("team", month);
export const getEmployeeReportForAdmin = (id: string, month: string) => getReport(`employee/${id}`, month);
export const getClientReportForAdmin = (id: string, month: string) => getReport(`client/${id}`, month);