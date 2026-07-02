import { z } from "zod";

export const loginSchema = z.object({
  username: z
    .string()
    .min(1, "Username is required")
    .transform((v) => v.toLowerCase().trim()),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export type Department = "sales" | "kitchen_production" | "stores" | "services";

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
  stores: {
    label: "Stores",
    slug: "stores",
    accent: "#27AE60",
    icon: "Package",
  },
  services: {
    label: "Services",
    slug: "services",
    accent: "#8E44AD",
    icon: "Users",
  },
};

export const SLUG_TO_DEPARTMENT: Record<string, Department> = Object.fromEntries(
  Object.entries(DEPARTMENT_CONFIG).map(([dept, cfg]) => [cfg.slug, dept as Department])
) as Record<string, Department>;
