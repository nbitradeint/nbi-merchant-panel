export const SESSION_COOKIE = "admin_session"; // holds the backend token
export const USER_COOKIE = "admin_user"; // holds the display info (name, role)
export const SESSION_MAX_AGE = 60 * 60 * 8; 

// Roles allowed to enter this admin panel. Confirm the exact names with your senior.
export const ADMIN_PANEL_ROLES = ["super_admin", "admin", "manager", "data_entry", "accountant", "officer"] as const;
