export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "WAREHOUSE_MANAGER"
  | "CALL_CENTER_AGENT"
  | "DELIVERY_DRIVER"
  | "OPERATIONS_MANAGER";

type RailCategory = "dashboard" | "crm" | "logistics" | "products" | "system";

/**
 * Mapping of Roles to their allowed sidebar rails.
 */
export const ROLE_ALLOWED_RAILS: Record<string, RailCategory[]> = {
  SUPER_ADMIN: ["dashboard", "crm", "logistics", "products", "system"],
  ADMIN: ["dashboard", "crm", "logistics", "products", "system"],
  WAREHOUSE_MANAGER: ["logistics", "products"],
  CALL_CENTER_AGENT: ["crm"],
  OPERATIONS_MANAGER: ["dashboard", "crm", "logistics"],
  DELIVERY_DRIVER: [], // Has a completely different app view (/driver)
};

/**
 * Mapping of Roles to allowed route prefixes for server-side route checking.
 */
export const ROLE_ALLOWED_ROUTES: Record<string, string[]> = {
  SUPER_ADMIN: ["/"],
  ADMIN: ["/"],
  WAREHOUSE_MANAGER: [
    "/warehouse",
    "/inventory",
    "/products",
    "/logistics",
    "/hub", // Hub routes
    "/settings/profile" // everyone can see their own profile
  ],
  CALL_CENTER_AGENT: [
    "/call-center",
    "/orders",
    "/customers",
    "/settings/profile"
  ],
  OPERATIONS_MANAGER: [
    "/", // dashboard
    "/analytics",
    "/orders",
    "/customers",
    "/logistics",
    "/warehouse",
    "/hub",
    "/call-center",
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
export function hasAccessToRoute(role: string, pathname: string): boolean {
  // Always allow access to login/auth routes
  if (pathname.startsWith("/login") || pathname.startsWith("/auth")) {
    return true;
  }

  const allowedRoutes = ROLE_ALLOWED_ROUTES[role];
  if (!allowedRoutes) return false;

  // SUPER_ADMIN and ADMIN have global access (prefix "/")
  if (allowedRoutes.includes("/")) return true;

  // Exact match for root / for ops manager if allowed
  if (pathname === "/" && allowedRoutes.includes("/")) return true;

  return allowedRoutes.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  );
}

/**
 * Get the default route for a role when they hit an unauthorized page.
 */
export function getDefaultRouteForRole(role: string): string {
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
    case "OPERATIONS_MANAGER":
      return "/";
    case "WAREHOUSE_MANAGER":
      return "/hub/inventory";
    case "CALL_CENTER_AGENT":
      return "/call-center";
    case "DELIVERY_DRIVER":
      return "/driver";
    default:
      return "/login";
  }
}
