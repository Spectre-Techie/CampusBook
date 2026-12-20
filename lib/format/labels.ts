export function formatRole(role: string): string {
  switch (role) {
    case "club_lead":
      return "Club Lead";
    case "facility_admin":
      return "Facility Administrator";
    case "super_admin":
      return "Super Administrator";
    default:
      return role;
  }
}

export function formatClubStatus(status: string): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "active":
      return "Active";
    case "suspended":
      return "Suspended";
    default:
      return status;
  }
}
