"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, AlertCircle, Sun, Moon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TseLogo } from "@/components/tse-logo";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { loginSchema, type LoginFormData, type LoginResponse } from "@/lib/types";
import { setUser, getUser, getDepartmentRoute } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const user = getUser();
    if (user) router.replace(getDepartmentRoute(user.department));
  }, [router]);

  async function onSubmit(data: LoginFormData) {
    setServerError("");
    try {
      const { data: result, error } = await supabase.rpc("verify_staff_login", {
        p_username: data.username,
        p_password: data.password,
      });

      if (error) {
        setServerError("Connection error. Please try again.");
        return;
      }

      const response = result as LoginResponse;
      if (response.success && response.user) {
        setUser(response.user);
        router.push(getDepartmentRoute(response.user.department));
      } else {
        setServerError(response.error || "Login failed");
      }
    } catch {
      setServerError("Connection error. Please try again.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden">
      {/* decorative blur */}
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-brand/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-brand-light/10 rounded-full blur-3xl pointer-events-none" />

      <button
        onClick={toggle}
        className="absolute top-5 right-5 p-2.5 rounded-lg border border-border bg-card hover:bg-muted transition-colors cursor-pointer z-10"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4 text-muted-foreground" />
        ) : (
          <Moon className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      <div className="w-full max-w-[420px] px-5 relative z-10">
        {/* Logo on dark plaque */}
        <div className="flex justify-center mb-8">
          <div
            className="rounded-2xl px-10 py-7 shadow-xl"
            style={{ background: "linear-gradient(135deg, #2A1F12 0%, #4A3422 100%)" }}
          >
            <TseLogo size={160} />
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-card border border-border rounded-2xl p-8 card-lift">
          <h2 className="font-heading text-2xl text-foreground text-center mb-1 italic">
            Staff Portal
          </h2>
          <p className="text-sm text-muted-foreground text-center mb-7">
            Sign in to access your department
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {serverError && (
              <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg px-3 py-2.5 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Username
              </Label>
              <Input
                {...register("username")}
                placeholder="Enter your username"
                className="h-11"
                autoFocus
              />
              {errors.username && (
                <p className="text-destructive text-xs">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Password
              </Label>
              <div className="relative">
                <Input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-destructive text-xs">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 bg-brand text-white font-semibold hover:bg-brand-dark transition-colors cursor-pointer shadow-md shadow-brand/20"
            >
              {isSubmitting ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
        </div>

        <p className="text-center mt-8 text-xs text-muted-foreground">
          &copy; 2026 The Steam Engine Catering
        </p>
      </div>
    </div>
  );
}
