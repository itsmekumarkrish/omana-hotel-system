import { ServiceType } from "@/context/AppContext";

export function getServiceIcon(serviceType: ServiceType): string {
  switch (serviceType) {
    case "food": return "coffee";
    case "cleaning": return "wind";
    case "wifi": return "wifi";
    case "maintenance": return "tool";
    case "transport": return "truck";
    case "booking": return "calendar";
    case "laundry": return "layers";
    case "items": return "package";
    case "reception": return "user-check";
    default: return "bell";
  }
}

export function getServiceLabel(serviceType: ServiceType): string {
  switch (serviceType) {
    case "food": return "Food Orders";
    case "cleaning": return "Room Cleaning";
    case "wifi": return "WiFi / Internet";
    case "maintenance": return "Maintenance";
    case "transport": return "Transport / Cab";
    case "booking": return "Room Booking";
    case "laundry": return "Laundry";
    case "items": return "Item Requests";
    case "reception": return "Reception";
    default: return "Request";
  }
}

export function getActionLabel(serviceType: ServiceType): string {
  switch (serviceType) {
    case "food": return "Start Preparing";
    case "cleaning": return "Start Cleaning";
    case "wifi": return "Resolve Issue";
    case "maintenance": return "Assign Technician";
    case "transport": return "Arrange Cab";
    case "booking": return "Check Availability";
    case "laundry": return "Start Laundry";
    case "items": return "Send Item";
    case "reception": return "Approve";
    default: return "Accept";
  }
}

export function getCompletionLabel(serviceType: ServiceType): string {
  switch (serviceType) {
    case "food": return "Mark Done";
    case "cleaning": return "Completed";
    case "wifi": return "Resolved";
    case "maintenance": return "Mark Resolved";
    case "transport": return "Cab Assigned";
    case "booking": return "Confirm Booking";
    case "laundry": return "Done";
    case "items": return "Item Sent";
    case "reception": return "Done";
    default: return "Complete";
  }
}

export function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}
