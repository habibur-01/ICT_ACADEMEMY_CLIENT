import { api } from "../api/client";

const lsGet = (k, fallback) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};

const lsSet = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

const toActivityLog = (l) => ({
  id: l.id,
  actorId: l.actor_id,
  actorName: l.actor_name,
  action: l.action,
  entityType: l.entity_type,
  entityLabel: l.entity_label,
  createdAt: l.created_at,
});

export const fetchActivityLogs = async (params = {}) => {
  const { data } = await api.get("/api/admin/activity-logs", { params });
  const list = data?.data ?? data;
  return Array.isArray(list) ? list.map(toActivityLog) : [];
};

export const logAdminActivity = async (entry) => {
  try {
    const { data } = await api.post("/api/admin/activity-logs", {
      actor_name: entry.actorName,
      action: entry.action,
      entity_type: entry.entityType,
      entity_label: entry.entityLabel,
    });
    return toActivityLog(data?.data ?? data);
  } catch {
    return null;
  }
};

export const deleteActivityLog = async (id) => {
  await api.delete(`/api/admin/activity-logs/${id}`);
};

const toAnnouncement = (a) => ({
  id: a.id,
  title: a.title,
  message: a.message,
  audience: a.audience || "all",
  priority: a.priority || "normal",
  isActive: a.is_active !== false,
  createdAt: a.created_at,
});

export const fetchAnnouncements = async () => {
  const { data } = await api.get("/api/admin/announcements");
  const list = data?.data ?? data;
  return Array.isArray(list) ? list.map(toAnnouncement) : [];
};

export const createAnnouncement = async (payload) => {
  const { data } = await api.post("/api/admin/announcements", {
    title: payload.title,
    message: payload.message,
    audience: payload.audience || "all",
    priority: payload.priority || "normal",
    is_active: payload.isActive !== false,
  });
  return toAnnouncement(data?.data ?? data);
};

export const updateAnnouncement = async (id, patch) => {
  const body = {};
  if (patch.title !== undefined) body.title = patch.title;
  if (patch.message !== undefined) body.message = patch.message;
  if (patch.audience !== undefined) body.audience = patch.audience;
  if (patch.priority !== undefined) body.priority = patch.priority;
  if (patch.isActive !== undefined) body.is_active = Boolean(patch.isActive);
  const { data } = await api.patch(`/api/admin/announcements/${id}`, body);
  return toAnnouncement(data?.data ?? data);
};

export const deleteAnnouncement = async (id) => {
  await api.delete(`/api/admin/announcements/${id}`);
};

export const fetchAssignments = async () => lsGet("admin_assignments", []);

export const createAssignment = async (payload) => {
  const list = lsGet("admin_assignments", []);
  const item = { id: "asg-" + Date.now(), createdAt: new Date().toISOString(), ...payload };
  lsSet("admin_assignments", [item, ...list]);
  return item;
};

export const updateAssignment = async (id, patch) => {
  lsSet(
    "admin_assignments",
    lsGet("admin_assignments", []).map((x) => (x.id === id ? { ...x, ...patch } : x)),
  );
};

export const deleteAssignment = async (id) => {
  lsSet(
    "admin_assignments",
    lsGet("admin_assignments", []).filter((x) => x.id !== id),
  );
};

export const fetchAllCertificates = async () => lsGet("admin_certificates", []);

export const issueCertificateRecord = async (payload) => {
  const list = lsGet("admin_certificates", []);
  const item = {
    id: "cert-" + Date.now(),
    status: "issued",
    issuedAt: new Date().toISOString(),
    ...payload,
  };
  lsSet("admin_certificates", [item, ...list]);
  return item;
};

export const updateCertificateStatus = async (id, status) => {
  lsSet(
    "admin_certificates",
    lsGet("admin_certificates", []).map((x) => (x.id === id ? { ...x, status } : x)),
  );
};

export const deleteCertificateRecord = async (id) => {
  lsSet(
    "admin_certificates",
    lsGet("admin_certificates", []).filter((x) => x.id !== id),
  );
};

export const fetchPlatformSettings = async () => lsGet("platform_settings", {});

export const savePlatformSetting = async (key, value) => {
  const settings = lsGet("platform_settings", {});
  settings[key] = value;
  lsSet("platform_settings", settings);
  return settings;
};

const toCmsSection = (s) => ({
  id: s.section_key,
  sectionKey: s.section_key,
  title: s.title || "",
  content: s.content || "",
  ctaLabel: s.cta_label || "",
  ctaUrl: s.cta_url || "",
  isActive: s.is_active !== false,
  updatedAt: s.updated_at,
});

export const fetchCmsSections = async () => {
  const { data } = await api.get("/api/admin/cms");
  const list = data?.data ?? data;
  return Array.isArray(list) ? list.map(toCmsSection) : [];
};

export const saveCmsSection = async (sectionKey, payload) => {
  const key = typeof sectionKey === "string" ? sectionKey : sectionKey?.sectionKey;
  const body = typeof sectionKey === "object" ? sectionKey : payload;
  const { data } = await api.put(`/api/admin/cms/${key}`, {
    title: body.title,
    content: body.content || null,
    cta_label: body.ctaLabel || null,
    cta_url: body.ctaUrl || null,
    is_active: body.isActive !== false,
  });
  return toCmsSection(data?.data ?? data);
};

export const deleteCmsSection = async (sectionKey) => {
  await api.delete(`/api/admin/cms/${sectionKey}`);
};

export const fetchCoupons = async () => lsGet("admin_coupons", []);

export const createCoupon = async (payload) => {
  const list = lsGet("admin_coupons", []);
  const item = { id: "cpn-" + Date.now(), ...payload };
  lsSet("admin_coupons", [item, ...list]);
  return item;
};

export const updateCoupon = async (id, patch) => {
  lsSet(
    "admin_coupons",
    lsGet("admin_coupons", []).map((x) => (x.id === id ? { ...x, ...patch } : x)),
  );
};

export const deleteCoupon = async (id) => {
  lsSet(
    "admin_coupons",
    lsGet("admin_coupons", []).filter((x) => x.id !== id),
  );
};
