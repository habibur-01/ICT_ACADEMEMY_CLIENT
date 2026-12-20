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

export const fetchActivityLogs = async () => lsGet("admin_activity_logs", []);

export const logAdminActivity = async (entry) => {
  const list = lsGet("admin_activity_logs", []);
  const item = {
    id: "log-" + Date.now(),
    createdAt: new Date().toISOString(),
    ...entry,
  };
  lsSet("admin_activity_logs", [item, ...list].slice(0, 200));
  return item;
};

export const deleteActivityLog = async (id) => {
  lsSet(
    "admin_activity_logs",
    lsGet("admin_activity_logs", []).filter((x) => x.id !== id),
  );
};

export const fetchAnnouncements = async () => lsGet("admin_announcements", []);

export const createAnnouncement = async (payload) => {
  const list = lsGet("admin_announcements", []);
  const item = { id: "ann-" + Date.now(), createdAt: new Date().toISOString(), ...payload };
  lsSet("admin_announcements", [item, ...list]);
  return item;
};

export const updateAnnouncement = async (id, patch) => {
  lsSet(
    "admin_announcements",
    lsGet("admin_announcements", []).map((x) => (x.id === id ? { ...x, ...patch } : x)),
  );
};

export const deleteAnnouncement = async (id) => {
  lsSet(
    "admin_announcements",
    lsGet("admin_announcements", []).filter((x) => x.id !== id),
  );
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

export const fetchCmsSections = async () => lsGet("cms_sections", []);

export const saveCmsSection = async (section) => {
  const list = lsGet("cms_sections", []);
  const idx = list.findIndex((x) => x.id === section.id);
  if (idx >= 0) list[idx] = { ...list[idx], ...section };
  else list.push({ id: "cms-" + Date.now(), ...section });
  lsSet("cms_sections", list);
};

export const deleteCmsSection = async (id) => {
  lsSet(
    "cms_sections",
    lsGet("cms_sections", []).filter((x) => x.id !== id),
  );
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
