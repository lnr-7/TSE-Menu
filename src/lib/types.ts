import { z } from "zod";

export const loginSchema = z.object({
  username: z
    .string()
    .min(1, "Username is required")
    .transform((v) => v.toLowerCase().trim()),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export type Department =
  | "sales"
  | "kitchen_production"
  | "services"
  | "stores"
  | "logistics"
  | "management"
  | "hr"
  | "technical_admin";

export interface StaffUser {
  id: string;
  username: string;
  full_name: string;
  department: Department;
  role: string;
}

export interface LoginResponse {
  success: boolean;
  error?: string;
  user?: StaffUser;
}

export const DEPARTMENT_CONFIG: Record<
  Department,
  { label: string; slug: string; accent: string; icon: string }
> = {
  sales: {
    label: "Sales",
    slug: "sales",
    accent: "#F1B53D",
    icon: "TrendingUp",
  },
  kitchen_production: {
    label: "Kitchen Production",
    slug: "kitchen",
    accent: "#EF9700",
    icon: "ChefHat",
  },
  services: {
    label: "Services",
    slug: "services",
    accent: "#A76D12",
    icon: "Users",
  },
  stores: {
    label: "Stores",
    slug: "stores",
    accent: "#27AE60",
    icon: "Package",
  },
  logistics: {
    label: "Logistics",
    slug: "logistics",
    accent: "#3498DB",
    icon: "Truck",
  },
  management: {
    label: "Management",
    slug: "management",
    accent: "#D4A017",
    icon: "BarChart3",
  },
  hr: {
    label: "Human Resources",
    slug: "hr",
    accent: "#1ABC9C",
    icon: "UserCheck",
  },
  technical_admin: {
    label: "Technical Admin",
    slug: "technical",
    accent: "#8E44AD",
    icon: "Shield",
  },
};

export const SLUG_TO_DEPARTMENT: Record<string, Department> = Object.fromEntries(
  Object.entries(DEPARTMENT_CONFIG).map(([dept, cfg]) => [cfg.slug, dept as Department])
) as Record<string, Department>;
