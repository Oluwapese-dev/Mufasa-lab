export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "WAREHOUSE_MANAGER"
  | "HUB_MANAGER"
  | "CALL_CENTER_AGENT"
  | "CALL_CENTER_SUPERVISOR"
  | "DELIVERY_DRIVER"
  | "OPERATIONS_MANAGER";

export type RailCategory = "dashboard" | "crm" | "logistics" | "products" | "system";

/**
 * Mapping of Roles to their allowed sidebar rails.
 */
export const ROLE_ALLOWED_RAILS: Record<string, RailCategory[]> = {
  SUPER_ADMIN: ["dashboard", "crm", "logistics", "products", "system"],
  ADMIN: ["dashboard", "crm", "logistics", "products", "system"],
  OPERATIONS_MANAGER: ["dashboard", "crm", "logistics", "products"],
  WAREHOUSE_MANAGER: ["logistics", "products"],
  HUB_MANAGER: ["logistics", "products"],
  CALL_CENTER_AGENT: ["crm"],
  CALL_CENTER_SUPERVISOR: ["crm"],
  DELIVERY_DRIVER: [], // Has a standalone mobile-first view (/driver)
};

/**
 * Mapping of Roles to allowed route prefixes for server-side route checking.
 */
export const ROLE_ALLOWED_ROUTES: Record<string, string[]> = {
  SUPER_ADMIN: ["*"],
  ADMIN: ["*"],
  OPERATIONS_MANAGER: [
    "/",
    "/analytics",
    "/orders",
    "/customers",
    "/logistics",
    "/warehouse",
    "/inventory",
    "/products",
    "/hub",
    "/call-center",
    "/settings/profile"
  ],
  WAREHOUSE_MANAGER: [
    "/warehouse",
    "/inventory",
    "/products",
    "/logistics",
    "/hub",
    "/settings/profile"
  ],
  HUB_MANAGER: [
    "/hub",
    "/warehouse",
    "/inventory",
    "/products",
    "/logistics",
    "/settings/profile"
  ],
  CALL_CENTER_AGENT: [
    "/call-center",
    "/orders",
    "/customers",
    "/settings/profile"
  ],
  CALL_CENTER_SUPERVISOR: [
    "/call-center",
    "/orders",
    "/customers",
    "/settings/profile"
  ],
  DELIVERY_DRIVER: [
    "/driver",
    "/settings/profile"
  ]
};

/**
 * Helper to determine if a role has access to a specific path.
 */
export function hasAccessToRoute(rawRole?: string | null, pathname: string = "/"): boolean {
  if (!pathname) return true;

  // Always allow access to public, auth, and asset routes
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/embed") ||
    pathname.startsWith("/funnel") ||
    pathname.startsWith("/track") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return true;
  }

  const role = (rawRole || "Staff").toUpperCase();

  // Super Admin & Admin have full unrestricted access to EVERYTHING
  if (role === "SUPER_ADMIN" || role === "ADMIN") {
    return true;
  }

  const allowedRoutes = ROLE_ALLOWED_ROUTES[role];
  if (!allowedRoutes) {
    // If role is unrecognized, allow profile access as fallback
    return pathname === "/settings/profile" || pathname.startsWith("/settings/profile");
  }

  if (allowedRoutes.includes("*")) {
    return true;
  }

  // Exact match for root "/" (e.g. Operations Manager)
  if (pathname === "/" && allowedRoutes.includes("/")) {
    return true;
  }

  return allowedRoutes.some(route => {
    if (route === "/") return pathname === "/";
    return pathname === route || pathname.startsWith(`${route}/`);
  });
}

/**
 * Get the default home route for a role.
 */
export function getDefaultRouteForRole(rawRole?: string | null): string {
  const role = (rawRole || "").toUpperCase();

  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
    case "OPERATIONS_MANAGER":
      return "/";
    case "WAREHOUSE_MANAGER":
      return "/warehouse";
    case "HUB_MANAGER":
      return "/hub";
    case "CALL_CENTER_AGENT":
    case "CALL_CENTER_SUPERVISOR":
      return "/call-center";
    case "DELIVERY_DRIVER":
      return "/driver";
    default:
      return "/orders/today";
  }
}
