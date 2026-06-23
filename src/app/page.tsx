"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, User, Lock, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TseLogo } from "@/components/tse-logo";
import { supabase } from "@/lib/supabase";
import { loginSchema, type LoginFormData, type LoginResponse } from "@/lib/types";
import { setUser, getUser, getDepartmentRoute } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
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
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_20%_50%,rgba(241,181,61,0.08),transparent_50%),radial-gradient(ellipse_at_80%_20%,rgba(239,151,0,0.06),transparent_50%),radial-gradient(ellipse_at_50%_80%,rgba(167,109,18,0.05),transparent_50%)]" />

      {/* Steam lines */}
      {[10, 25, 50, 75, 90].map((left, i) => (
        <div
          key={i}
          className="fixed bottom-0 w-[2px] animate-steam"
          style={{
            left: `${left}%`,
            height: `${80 + i * 15}px`,
            background:
              "linear-gradient(to top, rgba(241,181,61,0.15), transparent)",
            animationDuration: `${6 + i * 1.5}s`,
            animationDelay: `${i * 0.8}s`,
          }}
        />
      ))}

      <div className="relative z-10 w-full max-w-[440px] px-5">
        <div className="bg-gradient-to-br from-[#3A3120] to-[#2E2616] border border-[#F1B53D]/20 rounded-2xl p-10 shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_80px_rgba(241,181,61,0.05)]">
          {/* Logo */}
          <div className="text-center mb-9">
            <div className="flex justify-center mb-4">
              <TseLogo size={80} />
            </div>
            <p className="text-[11px] text-[#A76D12] tracking-[2px] uppercase">
              Staff Portal
            </p>
          </div>

          {/* Divider */}
          <div className="w-[60px] h-[2px] bg-gradient-to-r from-transparent via-[#F1B53D] to-transparent mx-auto mb-8" />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Server error */}
            {serverError && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-3 py-2.5 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Username */}
            <div className="space-y-2">
              <Label className="text-[11px] font-semibold tracking-[1.5px] uppercase text-[#A76D12]">
                Username
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#A76D12]/60" />
                <Input
                  {...register("username")}
                  placeholder="Enter your username"
                  className="pl-10 bg-black/30 border-[#F1B53D]/15 text-[#FFF8E7] placeholder:text-[#FFF8E7]/30 focus-visible:border-[#F1B53D] focus-visible:ring-[#F1B53D]/10 h-12 rounded-[10px]"
                  autoFocus
                />
              </div>
              {errors.username && (
                <p className="text-red-400 text-xs">{errors.username.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label className="text-[11px] font-semibold tracking-[1.5px] uppercase text-[#A76D12]">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#A76D12]/60" />
                <Input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="pl-10 pr-10 bg-black/30 border-[#F1B53D]/15 text-[#FFF8E7] placeholder:text-[#FFF8E7]/30 focus-visible:border-[#F1B53D] focus-visible:ring-[#F1B53D]/10 h-12 rounded-[10px]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A76D12]/60 hover:text-[#F1B53D] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-xs">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-gradient-to-r from-[#F1B53D] to-[#EF9700] text-[#1A1510] font-bold tracking-[2px] uppercase rounded-[10px] hover:shadow-[0_8px_24px_rgba(241,181,61,0.3)] hover:-translate-y-0.5 transition-all disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <div className="h-5 w-5 border-2 border-[#1A1510]/30 border-t-[#1A1510] rounded-full animate-spin" />
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <p className="text-center mt-6 text-[11px] text-[#725D2D]/60 tracking-[1px]">
            THE STEAM ENGINE CATERING &copy; 2026
          </p>
        </div>
      </div>
    </div>
  );
}
