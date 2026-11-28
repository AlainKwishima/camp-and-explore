"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  ShieldCheck,
  UserPlus,
  Users,
  KeyRound,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  Search,
  Phone,
  Mail,
  Save,
  X,
  Check,
  Lock,
  Unlock,
} from "lucide-react";
import { settingsService } from "@/lib/services/settingsService";
import {
  AdminSettings,
  StaffUser,
  StaffRole,
  StaffPermission,
} from "@/types/admin";
import {
  PERMISSION_DEFINITIONS,
  ROLE_DEFAULT_PERMISSIONS,
} from "@/data/staffUsers";

export function StaffManagementView() {
  const [settings, setSettings] = useState<AdminSettings>(settingsService.getSettings());
  const [staffList, setStaffList] = useState<StaffUser[]>(settingsService.getAllStaff());
  const [activeStaff, setActiveStaff] = useState<StaffUser>(settingsService.getActiveStaff());

  // Filter & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  // Modals state
  const [mounted, setMounted] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffUser | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<StaffUser | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Success / Alert message
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Business profile section collapse toggle (removed)

  // New Staff Form State
  const [newStaffForm, setNewStaffForm] = useState<{
    name: string;
    email: string;
    phone: string;
    role: StaffRole;
    roleTitle: string;
    permissions: StaffPermission[];
    active: boolean;
  }>({
    name: "",
    email: "",
    phone: "",
    role: "operations_manager",
    roleTitle: "Operations Coordinator",
    permissions: ROLE_DEFAULT_PERMISSIONS["operations_manager"],
    active: true,
  });

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const reloadData = () => {
    setSettings(settingsService.getSettings());
    setStaffList(settingsService.getAllStaff());
    setActiveStaff(settingsService.getActiveStaff());
  };

  useEffect(() => {
    reloadData();
    const handleStaffChange = () => reloadData();
    window.addEventListener("admin_staff_updated", handleStaffChange);
    window.addEventListener("active_staff_changed", handleStaffChange);
    window.addEventListener("admin_settings_updated", handleStaffChange);
    return () => {
      window.removeEventListener("admin_staff_updated", handleStaffChange);
      window.removeEventListener("active_staff_changed", handleStaffChange);
      window.removeEventListener("admin_settings_updated", handleStaffChange);
    };
  }, []);

  // Lock body scroll and listen for Escape key when any modal is open
  useEffect(() => {
    const isAnyModalOpen = isAddModalOpen || !!editingStaff || !!deletingStaff;
    if (isAnyModalOpen) {
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setIsAddModalOpen(false);
          setEditingStaff(null);
          setDeletingStaff(null);
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [isAddModalOpen, editingStaff, deletingStaff]);

  // Handle Switch Simulated Persona
  const handleSwitchStaff = (id: string) => {
    const updated = settingsService.setActiveStaff(id);
    setActiveStaff(updated);
    showToast(`Active persona switched to ${updated.name}`);
  };

  // Open Add Modal
  const handleOpenAddModal = () => {
    setNewStaffForm({
      name: "",
      email: "",
      phone: "+250 ",
      role: "operations_manager",
      roleTitle: "Operations Specialist",
      permissions: [...ROLE_DEFAULT_PERMISSIONS["operations_manager"]],
      active: true,
    });
    setIsAddModalOpen(true);
  };

  // Handle Add Role Preset Change
  const handleNewStaffRolePresetChange = (role: StaffRole) => {
    const defaultTitle =
      role === "super_admin"
        ? "Platform Administrator"
        : role === "operations_manager"
        ? "Operations Specialist"
        : role === "reservation_agent"
        ? "Guest Relations Agent"
        : "Field Trail Guide";

    setNewStaffForm((prev) => ({
      ...prev,
      role,
      roleTitle: prev.roleTitle === "" || prev.roleTitle.includes("Specialist") || prev.roleTitle.includes("Guide") || prev.roleTitle.includes("Administrator") || prev.roleTitle.includes("Agent") ? defaultTitle : prev.roleTitle,
      permissions: [...ROLE_DEFAULT_PERMISSIONS[role]],
    }));
  };

  // Toggle permission on New Staff Form
  const toggleNewStaffPermission = (permId: StaffPermission) => {
    setNewStaffForm((prev) => {
      const exists = prev.permissions.includes(permId);
      const updated = exists
        ? prev.permissions.filter((p) => p !== permId)
        : [...prev.permissions, permId];
      return { ...prev, permissions: updated };
    });
  };

  // Submit Add New Staff
  const handleSubmitAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffForm.name.trim() || !newStaffForm.email.trim()) {
      showToast("Name and email are required", "error");
      return;
    }

    // Check email uniqueness
    if (staffList.some((s) => s.email.toLowerCase() === newStaffForm.email.toLowerCase())) {
      showToast("A staff member with this email already exists", "error");
      return;
    }

    const created = settingsService.addStaff({
      name: newStaffForm.name.trim(),
      email: newStaffForm.email.trim(),
      phone: newStaffForm.phone.trim() || "+250 788 000 000",
      role: newStaffForm.role,
      roleTitle: newStaffForm.roleTitle.trim() || "Staff Member",
      permissions: newStaffForm.permissions,
      active: newStaffForm.active,
    });

    setIsAddModalOpen(false);
    reloadData();
    showToast(`Staff member "${created.name}" created with ${created.permissions?.length || 0} privileges.`);
  };

  // Open Edit Modal
  const handleOpenEditModal = (staff: StaffUser) => {
    setEditingStaff({
      ...staff,
      permissions: staff.permissions ? [...staff.permissions] : [...(ROLE_DEFAULT_PERMISSIONS[staff.role] || [])],
    });
  };

  // Toggle permission on Editing Staff
  const toggleEditPermission = (permId: StaffPermission) => {
    if (!editingStaff) return;
    const currentPerms = editingStaff.permissions || [];
    const exists = currentPerms.includes(permId);
    const updated = exists
      ? currentPerms.filter((p) => p !== permId)
      : [...currentPerms, permId];
    setEditingStaff({ ...editingStaff, permissions: updated });
  };

  // Submit Edit Staff
  const handleSubmitEditStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;

    if (!editingStaff.name.trim() || !editingStaff.email.trim()) {
      showToast("Name and email cannot be empty", "error");
      return;
    }

    settingsService.updateStaff(editingStaff.id, {
      name: editingStaff.name.trim(),
      email: editingStaff.email.trim(),
      phone: editingStaff.phone.trim(),
      role: editingStaff.role,
      roleTitle: editingStaff.roleTitle.trim(),
      permissions: editingStaff.permissions,
      active: editingStaff.active,
    });

    setEditingStaff(null);
    reloadData();
    showToast(`Updated access privileges for ${editingStaff.name}.`);
  };

  // Submit Delete Staff
  const handleConfirmDelete = () => {
    if (!deletingStaff) return;
    if (deletingStaff.id === "staff-1") {
      showToast("Cannot remove the primary Founder/Super Admin account.", "error");
      setDeletingStaff(null);
      return;
    }

    const name = deletingStaff.name;
    const success = settingsService.removeStaff(deletingStaff.id);
    setDeletingStaff(null);
    reloadData();
    if (success) {
      showToast(`Staff member "${name}" was removed from the system.`);
    } else {
      showToast("Unable to remove staff member.", "error");
    }
  };


  // Filtered staff list
  const filteredStaff = staffList.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      q === "" ||
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q) ||
      s.roleTitle.toLowerCase().includes(q) ||
      s.id.toLowerCase().includes(q);

    const matchesRole =
      roleFilter === "all" ||
      (roleFilter === "super_admin" && s.role === "super_admin") ||
      (roleFilter === "operations_manager" && s.role === "operations_manager") ||
      (roleFilter === "reservation_agent" && s.role === "reservation_agent") ||
      (roleFilter === "field_guide" && s.role === "field_guide");

    return matchesSearch && matchesRole;
  });

  // Calculate Metrics
  const totalStaffCount = staffList.length;
  const activeStaffCount = staffList.filter((s) => s.active).length;
  const adminAndOpsCount = staffList.filter((s) => s.role === "super_admin" || s.role === "operations_manager").length;
  const fieldAndGuidesCount = staffList.filter((s) => s.role === "field_guide" || s.role === "reservation_agent").length;

  return (
    <div className="space-y-6 sm:space-y-8 max-w-6xl animate-in fade-in duration-200 pb-12">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center space-x-2 px-4 py-3 rounded-xl shadow-lg border text-xs font-bold animate-in slide-in-from-bottom-2 ${
            notification.type === "success"
              ? "bg-emerald-900 text-white border-emerald-700"
              : "bg-red-900 text-white border-red-700"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-red-400" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight flex items-center space-x-2.5">
            <ShieldCheck className="w-6 h-6 text-brand-primary" />
            <span>Staff Management</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1 max-w-2xl">
            Manage staff accounts, assign operational roles, and customize permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-brand-primary hover:bg-brand-hover text-white rounded-xl text-xs font-bold shadow-xs transition-colors whitespace-nowrap flex-shrink-0 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Staff</span>
        </button>
      </div>

      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Total Staff</p>
          <p className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-1 tabular-nums">
            {totalStaffCount}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Registered</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Active On Duty</p>
          <p className="text-2xl font-extrabold text-emerald-700 tracking-tight mt-1 tabular-nums">
            {activeStaffCount}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Active accounts</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Leadership & Ops</p>
          <p className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-1 tabular-nums">
            {adminAndOpsCount}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Leadership</p>
        </div>

        <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-xs">
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Field & Relations</p>
          <p className="text-2xl font-extrabold text-neutral-900 tracking-tight mt-1 tabular-nums">
            {fieldAndGuidesCount}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Field team</p>
        </div>
      </div>

      {/* Search Bar & Role Filter Pills */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl p-3.5 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff by name, email, phone, or title..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-neutral-200 rounded-xl outline-none focus:border-brand-primary font-medium"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pb-1 sm:pb-0 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setRoleFilter("all")}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap flex-shrink-0 transition-colors ${
                roleFilter === "all"
                  ? "bg-brand-primary text-white font-bold"
                  : "bg-neutral-100 hover:bg-neutral-200 text-neutral-600"
              }`}
            >
              All Roles ({staffList.length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter("super_admin")}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap flex-shrink-0 transition-colors ${
                roleFilter === "super_admin"
                  ? "bg-brand-primary text-white font-bold"
                  : "bg-neutral-100 hover:bg-neutral-200 text-neutral-600"
              }`}
            >
              Super Admin ({staffList.filter((s) => s.role === "super_admin").length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter("operations_manager")}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap flex-shrink-0 transition-colors ${
                roleFilter === "operations_manager"
                  ? "bg-brand-primary text-white font-bold"
                  : "bg-neutral-100 hover:bg-neutral-200 text-neutral-600"
              }`}
            >
              Operations ({staffList.filter((s) => s.role === "operations_manager").length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter("reservation_agent")}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap flex-shrink-0 transition-colors ${
                roleFilter === "reservation_agent"
                  ? "bg-brand-primary text-white font-bold"
                  : "bg-neutral-100 hover:bg-neutral-200 text-neutral-600"
              }`}
            >
              Reservations ({staffList.filter((s) => s.role === "reservation_agent").length})
            </button>
            <button
              type="button"
              onClick={() => setRoleFilter("field_guide")}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap flex-shrink-0 transition-colors ${
                roleFilter === "field_guide"
                  ? "bg-brand-primary text-white font-bold"
                  : "bg-neutral-100 hover:bg-neutral-200 text-neutral-600"
              }`}
            >
              Guides ({staffList.filter((s) => s.role === "field_guide").length})
            </button>
          </div>
        </div>
      </div>

      {/* Staff Roster: Desktop Table (hidden md:block) */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4 text-brand-primary" />
            <h3 className="font-extrabold text-sm sm:text-base text-neutral-900">
              Staff Directory
            </h3>
          </div>
          <span className="text-xs text-neutral-500 font-semibold">
            Current Persona: <strong className="text-brand-primary">{activeStaff.name}</strong>
          </span>
        </div>

        {/* Desktop Master Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-neutral-50/80 border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Staff Member</th>
                <th className="py-3 px-4">Role & Title</th>
                <th className="py-3 px-4">Contact Phone</th>
                <th className="py-3 px-4">Permissions</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-800">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-400">
                    No staff members match the current search or role filter.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staff) => {
                  const perms = staff.permissions || ROLE_DEFAULT_PERMISSIONS[staff.role] || [];
                  const isPrimaryAdmin = staff.id === "staff-1";
                  const isActivePersona = activeStaff.id === staff.id;

                  return (
                    <tr key={staff.id} className="hover:bg-neutral-50/80 transition-colors">
                      {/* 1. Staff Member */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2.5">
                          <div className="w-8 h-8 rounded-full bg-brand-light text-brand-primary flex items-center justify-center font-extrabold text-xs border border-brand-primary/20">
                            {staff.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center space-x-1.5">
                              <p className="font-bold text-neutral-900">{staff.name}</p>
                              {isPrimaryAdmin && (
                                <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded font-bold">
                                  Owner
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-1.5 text-[11px] text-neutral-400">
                              <Mail className="w-3 h-3 text-neutral-400" />
                              <span>{staff.email}</span>
                              <span className="font-mono text-[10px] text-neutral-300">({staff.id})</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Role & Title */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider block w-fit mb-1 ${
                            staff.role === "super_admin"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : staff.role === "operations_manager"
                              ? "bg-sky-50 text-sky-800 border border-sky-200"
                              : staff.role === "reservation_agent"
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : "bg-purple-50 text-purple-800 border border-purple-200"
                          }`}
                        >
                          {staff.role.replace("_", " ")}
                        </span>
                        <p className="text-xs font-semibold text-neutral-700">{staff.roleTitle}</p>
                      </td>

                      {/* 3. Phone */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono text-neutral-600">
                        <a
                          href={`tel:${staff.phone.replace(/\s+/g, "")}`}
                          className="flex items-center space-x-1 hover:text-brand-primary"
                        >
                          <Phone className="w-3 h-3 text-neutral-400" />
                          <span>{staff.phone}</span>
                        </a>
                      </td>

                      {/* 4. Granted Privileges */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                perms.length === PERMISSION_DEFINITIONS.length
                                  ? "bg-emerald-100 text-emerald-800"
                                  : perms.length >= 4
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-neutral-100 text-neutral-700"
                              }`}
                            >
                              {perms.length === PERMISSION_DEFINITIONS.length
                                ? "Full (8/8)"
                                : `${perms.length}/${PERMISSION_DEFINITIONS.length} Granted`}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(staff)}
                              className="text-[11px] font-bold text-brand-primary hover:underline flex items-center space-x-0.5"
                            >
                              <KeyRound className="w-3 h-3" />
                              <span>Configure</span>
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {perms.slice(0, 3).map((p) => {
                              const def = PERMISSION_DEFINITIONS.find((d) => d.id === p);
                              return (
                                <span
                                  key={p}
                                  className="text-[9px] bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded font-medium truncate max-w-[120px]"
                                  title={def?.description}
                                >
                                  {def?.label.split(" ")[0]}
                                </span>
                              );
                            })}
                            {perms.length > 3 && (
                              <span className="text-[9px] bg-neutral-100 text-neutral-500 px-1 py-0.5 rounded font-mono">
                                +{perms.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* 5. Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center space-x-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            staff.active
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-neutral-100 text-neutral-400"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              staff.active ? "bg-emerald-500" : "bg-neutral-400"
                            }`}
                          />
                          <span>{staff.active ? "Active" : "Inactive"}</span>
                        </span>
                      </td>

                      {/* 6. Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end space-x-2">
                          {isActivePersona ? (
                            <span className="inline-flex items-center space-x-1 text-xs font-bold text-brand-primary bg-brand-light px-2.5 py-1 rounded-lg">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Active</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSwitchStaff(staff.id)}
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors whitespace-nowrap flex-shrink-0"
                              title="Simulate this staff member's interface permissions"
                            >
                              Simulate
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(staff)}
                            className="p-1.5 text-neutral-500 hover:text-brand-primary hover:bg-neutral-100 rounded-lg transition-colors"
                            title="Edit staff details and privileges"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {!isPrimaryAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeletingStaff(staff)}
                              className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Remove staff member"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View (block md:hidden) */}
        <div className="block md:hidden divide-y divide-neutral-100 p-3.5 space-y-3">
          {filteredStaff.length === 0 ? (
            <p className="py-6 text-center text-xs text-neutral-400">
              No staff members match the current search or role filter.
            </p>
          ) : (
            filteredStaff.map((staff) => {
              const perms = staff.permissions || ROLE_DEFAULT_PERMISSIONS[staff.role] || [];
              const isPrimaryAdmin = staff.id === "staff-1";
              const isActivePersona = activeStaff.id === staff.id;

              return (
                <div key={staff.id} className="pt-3.5 first:pt-0 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 rounded-full bg-brand-light text-brand-primary flex items-center justify-center font-extrabold text-xs border border-brand-primary/20">
                        {staff.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center space-x-1.5">
                          <p className="font-bold text-xs text-neutral-900">{staff.name}</p>
                          {isPrimaryAdmin && (
                            <span className="text-[9px] bg-amber-50 text-amber-700 border border-amber-200 px-1 py-0.2 rounded font-bold">
                              Owner
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-neutral-400 font-mono">{staff.email}</p>
                      </div>
                    </div>

                    <span
                      className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                        staff.role === "super_admin"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : staff.role === "operations_manager"
                          ? "bg-sky-50 text-sky-800 border border-sky-200"
                          : staff.role === "reservation_agent"
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : "bg-purple-50 text-purple-800 border border-purple-200"
                      }`}
                    >
                      {staff.role.replace("_", " ")}
                    </span>
                  </div>

                  {/* Title & Phone */}
                  <div className="bg-neutral-50 p-2.5 rounded-xl border border-neutral-100 space-y-1 text-xs">
                    <p className="font-bold text-neutral-900 text-[11px]">{staff.roleTitle}</p>
                    <p className="text-[11px] text-neutral-500 font-mono">{staff.phone}</p>
                    <div className="flex items-center justify-between pt-1 border-t border-neutral-200/50">
                      <span className="text-[10px] font-bold text-neutral-600">
                        Privileges: {perms.length}/{PERMISSION_DEFINITIONS.length} Granted
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(staff)}
                        className="text-[11px] font-bold text-brand-primary flex items-center space-x-1"
                      >
                        <KeyRound className="w-3 h-3" />
                        <span>Edit Privileges</span>
                      </button>
                    </div>
                  </div>

                  {/* Mobile Actions */}
                  <div className="flex items-center justify-between pt-1">
                    <span
                      className={`inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        staff.active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-neutral-100 text-neutral-400"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          staff.active ? "bg-emerald-500" : "bg-neutral-400"
                        }`}
                      />
                      <span>{staff.active ? "Active" : "Inactive"}</span>
                    </span>

                    <div className="flex items-center space-x-2">
                      {isActivePersona ? (
                        <span className="inline-flex items-center space-x-1 text-xs font-bold text-brand-primary bg-brand-light px-2.5 py-1 rounded-lg">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Active Role</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSwitchStaff(staff.id)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors whitespace-nowrap flex-shrink-0"
                        >
                          Simulate
                        </button>
                      )}

                      {!isPrimaryAdmin && (
                        <button
                          type="button"
                          onClick={() => setDeletingStaff(staff)}
                          className="p-1 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove staff"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: ADD NEW STAFF                                   */}
      {/* ======================================================== */}
      {isAddModalOpen && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            className="bg-white rounded-2xl border border-neutral-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-brand-light text-brand-primary flex items-center justify-center font-bold">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-neutral-900">Add Staff Member</h3>
                  <p className="text-xs text-neutral-400">Create staff account and assign role permissions.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitAddStaff} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-neutral-700 block mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newStaffForm.name}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
                    placeholder="e.g. Keza Diane"
                    className="w-full border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-700 block mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={newStaffForm.email}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, email: e.target.value })}
                    placeholder="e.g. keza@campandexplorekigali.com"
                    className="w-full border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-700 block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={newStaffForm.phone}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, phone: e.target.value })}
                    placeholder="+250 788 123 456"
                    className="w-full font-mono border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-700 block mb-1">Job Title</label>
                  <input
                    type="text"
                    value={newStaffForm.roleTitle}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, roleTitle: e.target.value })}
                    placeholder="e.g. Trail Operations Assistant"
                    className="w-full border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                  />
                </div>
              </div>

              {/* Role Preset Selector */}
              <div>
                <label className="font-bold text-neutral-700 block mb-1.5">
                  Role Preset
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: "super_admin", label: "Super Admin" },
                      { id: "operations_manager", label: "Operations Manager" },
                      { id: "reservation_agent", label: "Reservation Specialist" },
                      { id: "field_guide", label: "Field Guide" },
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleNewStaffRolePresetChange(r.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        newStaffForm.role === r.id
                          ? "border-brand-primary bg-brand-light/60 text-brand-dark font-bold"
                          : "border-neutral-200 hover:border-neutral-300 text-neutral-700"
                      }`}
                    >
                      <p className="text-xs">{r.label}</p>
                      <p className="text-[10px] text-neutral-400 mt-0.5">
                        {ROLE_DEFAULT_PERMISSIONS[r.id].length} default privileges
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Granular Permissions Checklist */}
              <div className="border border-neutral-200 rounded-xl p-3.5 space-y-2.5 bg-neutral-50/50">
                <div className="flex items-center justify-between pb-1.5 border-b border-neutral-200/80">
                  <div className="flex items-center space-x-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-brand-primary" />
                    <span className="font-bold text-neutral-800 text-xs">
                      Permissions ({newStaffForm.permissions.length}/{PERMISSION_DEFINITIONS.length})
                    </span>
                  </div>
                  <div className="space-x-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setNewStaffForm({
                          ...newStaffForm,
                          permissions: PERMISSION_DEFINITIONS.map((p) => p.id),
                        })
                      }
                      className="font-bold text-brand-primary hover:underline"
                    >
                      Grant All
                    </button>
                    <span className="text-neutral-300">•</span>
                    <button
                      type="button"
                      onClick={() => setNewStaffForm({ ...newStaffForm, permissions: [] })}
                      className="font-bold text-neutral-500 hover:underline"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const isChecked = newStaffForm.permissions.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className={`flex items-start space-x-2.5 p-2 rounded-lg border transition-colors cursor-pointer select-none ${
                          isChecked
                            ? "border-brand-primary/40 bg-white"
                            : "border-neutral-200 bg-white/60 opacity-70"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleNewStaffPermission(perm.id)}
                          className="mt-0.5 rounded text-brand-primary focus:ring-brand-primary accent-brand-primary"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-neutral-900 text-[11px] leading-tight">
                            {perm.label}
                          </p>
                          <p className="text-[10px] text-neutral-500 leading-tight mt-0.5">
                            {perm.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="font-bold text-neutral-800">Account Status</p>
                  <p className="text-[11px] text-neutral-400">Active members have system access.</p>
                </div>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newStaffForm.active}
                    onChange={(e) => setNewStaffForm({ ...newStaffForm, active: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary relative"></div>
                  <span className="text-xs font-bold text-neutral-700">
                    {newStaffForm.active ? "Active" : "Inactive"}
                  </span>
                </label>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-neutral-600 hover:bg-neutral-100 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-primary hover:bg-brand-hover text-white rounded-xl font-bold shadow-xs transition-colors"
                >
                  Create Staff
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* ======================================================== */}
      {/* MODAL 2: EDIT STAFF & PRIVILEGES                         */}
      {/* ======================================================== */}
      {editingStaff && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            className="bg-white rounded-2xl border border-neutral-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-brand-light text-brand-primary flex items-center justify-center font-bold">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-neutral-900">
                    Edit Staff & Permissions
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Update permissions for <strong className="text-neutral-700">{editingStaff.name}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmitEditStaff} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-neutral-700 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editingStaff.name}
                    onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
                    className="w-full border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-700 block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editingStaff.email}
                    onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })}
                    className="w-full border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-700 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editingStaff.phone}
                    onChange={(e) => setEditingStaff({ ...editingStaff, phone: e.target.value })}
                    className="w-full font-mono border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary"
                  />
                </div>

                <div>
                  <label className="font-bold text-neutral-700 block mb-1">Job Title</label>
                  <input
                    type="text"
                    value={editingStaff.roleTitle}
                    onChange={(e) => setEditingStaff({ ...editingStaff, roleTitle: e.target.value })}
                    className="w-full border border-neutral-300 rounded-xl p-2.5 outline-none focus:border-brand-primary font-medium"
                  />
                </div>
              </div>

              {/* Role Select & Quick Preset */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                <div>
                  <label className="font-bold text-neutral-700 block mb-1">Assigned Role</label>
                  <select
                    value={editingStaff.role}
                    onChange={(e) => {
                      const newRole = e.target.value as StaffRole;
                      setEditingStaff({
                        ...editingStaff,
                        role: newRole,
                      });
                    }}
                    className="border border-neutral-300 rounded-xl p-2 text-xs font-bold outline-none focus:border-brand-primary"
                  >
                    <option value="super_admin">Super Admin (Founder / Director)</option>
                    <option value="operations_manager">Operations Manager (Trail Logistics)</option>
                    <option value="reservation_agent">Reservation Specialist (Guest Relations)</option>
                    <option value="field_guide">Field Guide (Trail Leader)</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2 pt-3 sm:pt-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStaff({
                        ...editingStaff,
                        permissions: [...(ROLE_DEFAULT_PERMISSIONS[editingStaff.role] || [])],
                      });
                      showToast(`Reset to default ${editingStaff.role} permissions.`);
                    }}
                    className="text-[11px] font-bold text-brand-primary bg-brand-light/70 hover:bg-brand-light px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    Reset to Role Defaults
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStaff({
                        ...editingStaff,
                        permissions: PERMISSION_DEFINITIONS.map((p) => p.id),
                      });
                    }}
                    className="text-[11px] font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    Grant All (8/8)
                  </button>
                </div>
              </div>

              {/* Granular Permissions Switches */}
              <div className="border border-neutral-200 rounded-xl p-3.5 space-y-2 bg-neutral-50/50">
                <p className="font-bold text-neutral-800 text-xs">
                  Permissions Matrix ({(editingStaff.permissions || []).length}/{PERMISSION_DEFINITIONS.length})
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const isChecked = (editingStaff.permissions || []).includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        className={`flex items-start space-x-2.5 p-2 rounded-lg border transition-colors cursor-pointer select-none ${
                          isChecked
                            ? "border-brand-primary/50 bg-white"
                            : "border-neutral-200 bg-white/60 opacity-60"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleEditPermission(perm.id)}
                          className="mt-0.5 rounded text-brand-primary focus:ring-brand-primary accent-brand-primary"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-neutral-900 text-[11px] leading-tight">
                            {perm.label}
                          </p>
                          <p className="text-[10px] text-neutral-500 leading-tight mt-0.5">
                            {perm.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="font-bold text-neutral-800">Account Status</p>
                  <p className="text-[11px] text-neutral-400">Active members have system access.</p>
                </div>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingStaff.active}
                    onChange={(e) => setEditingStaff({ ...editingStaff, active: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary relative"></div>
                  <span className="text-xs font-bold text-neutral-700">
                    {editingStaff.active ? "Active" : "Suspended"}
                  </span>
                </label>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-4 py-2 text-neutral-600 hover:bg-neutral-100 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-primary hover:bg-brand-hover text-white rounded-xl font-bold shadow-xs transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* ======================================================== */}
      {/* MODAL 3: DELETE STAFF CONFIRMATION                       */}
      {/* ======================================================== */}
      {deletingStaff && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            className="bg-white rounded-2xl border border-neutral-200 shadow-2xl w-full max-w-md p-5 space-y-4 animate-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-neutral-900">Remove Staff Member</h3>
                <p className="text-xs text-neutral-500">This action will revoke system access.</p>
              </div>
            </div>

            <div className="bg-red-50/60 border border-red-100 p-3 rounded-xl text-xs text-red-900">
              <p>
                Are you sure you want to permanently remove <strong>{deletingStaff.name}</strong> ({deletingStaff.roleTitle})?
              </p>
              <p className="text-[11px] text-red-700 mt-1">
                They will lose access to all operational tools.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingStaff(null)}
                className="px-4 py-2 text-xs font-bold text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs transition-colors"
              >
                Remove Staff
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}