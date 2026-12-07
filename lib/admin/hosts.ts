const ADMIN_HOSTNAMES = new Set([
  "admin.campandexplorer.com",
  "admin-camp-and-explore.vercel.app",
]);

export function isAdminHost(hostname: string): boolean {
  return ADMIN_HOSTNAMES.has(hostname.toLowerCase());
}
