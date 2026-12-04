import { AdminSettings, StaffUser } from "@/types/admin";
import { staffUsersList } from "@/data/staffUsers";

const SETTINGS_KEY = "camp_explorer_admin_settings";
const ACTIVE_STAFF_KEY = "camp_explorer_active_staff_id";
const STAFF_KEY = "camp_explorer_staff_users";

const DEFAULT_SETTINGS: AdminSettings = {
  currency: "RWF",
  childDiscountPercent: 25,
  cancellationWindowHours: 24,
  organizationName: "Camp & Explore Kigali",
  organizationLocation: "Mount Jali, Jali Sector, Gasabo District, Kigali, Rwanda",
  organizationPhone: "+250 788 621 474",
  organizationAltPhone: "+250 728 421 419",
  organizationEmail: "campexp18@gmail.com",
  organizationWhatsApp: "+250788621474",
  emergencyContact: "+250 788 412 890 (Lead Guide Jean-Luc)",
};

export const settingsService = {
  getSettings(): AdminSettings {
    if (typeof window === "undefined") return DEFAULT_SETTINGS;
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (!stored) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
        return DEFAULT_SETTINGS;
      }
      const parsed = JSON.parse(stored);
      if (parsed && (parsed.organizationName === "Camp & Explorer" || parsed.organizationName === "Camp & Explore")) {
        parsed.organizationName = "Camp & Explore Kigali";
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(parsed));
      }
      const normalized = { ...DEFAULT_SETTINGS, ...parsed, currency: "RWF" as const };
      delete (normalized as AdminSettings & { rwfRate?: number }).rwfRate;
      if (parsed.currency !== "RWF" || "rwfRate" in parsed) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(normalized));
      }
      return normalized;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  updateSettings(updates: Partial<AdminSettings>): AdminSettings {
    const current = this.getSettings();
    const updated = { ...current, ...updates };

    if (typeof window !== "undefined") {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("admin_settings_updated", { detail: updated }));
    }

    return updated;
  },

  getAllStaff(): StaffUser[] {
    if (typeof window === "undefined") return staffUsersList;
    try {
      const stored = localStorage.getItem(STAFF_KEY);
      if (!stored) {
        localStorage.setItem(STAFF_KEY, JSON.stringify(staffUsersList));
        return staffUsersList;
      }
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : staffUsersList;
    } catch {
      return staffUsersList;
    }
  },

  getActiveStaff(): StaffUser {
    const all = this.getAllStaff();
    if (typeof window === "undefined") return all[0] || staffUsersList[0];
    try {
      const storedId = localStorage.getItem(ACTIVE_STAFF_KEY);
      const found = all.find((s) => s.id === storedId);
      return found || all[0] || staffUsersList[0];
    } catch {
      return all[0] || staffUsersList[0];
    }
  },

  setActiveStaff(staffId: string): StaffUser {
    const all = this.getAllStaff();
    const found = all.find((s) => s.id === staffId) || all[0] || staffUsersList[0];
    if (typeof window !== "undefined") {
      localStorage.setItem(ACTIVE_STAFF_KEY, found.id);
      window.dispatchEvent(new CustomEvent("active_staff_changed", { detail: found }));
    }
    return found;
  },

  addStaff(newStaffData: Omit<StaffUser, "id">): StaffUser {
    const currentStaff = this.getAllStaff();
    const id = `staff-${Date.now()}`;
    const newStaff: StaffUser = {
      ...newStaffData,
      id,
      active: true,
      createdAt: new Date().toISOString().split("T")[0],
    };
    const updated = [...currentStaff, newStaff];
    if (typeof window !== "undefined") {
      localStorage.setItem(STAFF_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("admin_staff_updated", { detail: updated }));
    }
    return newStaff;
  },

  updateStaff(staffId: string, updates: Partial<StaffUser>): StaffUser | null {
    const currentStaff = this.getAllStaff();
    const index = currentStaff.findIndex((s) => s.id === staffId);
    if (index === -1) return null;

    const updatedStaff = { ...currentStaff[index], ...updates };
    currentStaff[index] = updatedStaff;

    if (typeof window !== "undefined") {
      localStorage.setItem(STAFF_KEY, JSON.stringify(currentStaff));
      window.dispatchEvent(new CustomEvent("admin_staff_updated", { detail: currentStaff }));
      const activeStaff = this.getActiveStaff();
      if (activeStaff.id === staffId) {
        window.dispatchEvent(new CustomEvent("active_staff_changed", { detail: updatedStaff }));
      }
    }
    return updatedStaff;
  },

  removeStaff(staffId: string): boolean {
    const currentStaff = this.getAllStaff();
    // Protect primary founder / super admin (staff-1)
    if (staffId === "staff-1") {
      return false;
    }
    const updated = currentStaff.filter((s) => s.id !== staffId);
    if (typeof window !== "undefined") {
      localStorage.setItem(STAFF_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("admin_staff_updated", { detail: updated }));
      const activeStaff = this.getActiveStaff();
      if (activeStaff.id === staffId && updated.length > 0) {
        this.setActiveStaff(updated[0].id);
      }
    }
    return true;
  },

  resetStaffToDefaults(): StaffUser[] {
    if (typeof window !== "undefined") {
      localStorage.setItem(STAFF_KEY, JSON.stringify(staffUsersList));
      window.dispatchEvent(new CustomEvent("admin_staff_updated", { detail: staffUsersList }));
    }
    return staffUsersList;
  },

  formatMoney(amountInRwf: number, settings?: AdminSettings): string {
    void settings;
    return `FRw ${Math.round(amountInRwf).toLocaleString("en-US")}`;
  },
};
