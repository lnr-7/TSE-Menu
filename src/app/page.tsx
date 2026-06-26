"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, AlertCircle, Sun, Moon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import Grainient from "@/components/ui/effects/grainient";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/theme";
import { loginSchema, type LoginFormData, type LoginResponse } from "@/lib/types";
import { setUser, getUser } from "@/lib/auth";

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
    if (user) router.replace("/dashboard");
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
        router.push("/dashboard");
      } else {
        setServerError(response.error || "Login failed");
      }
    } catch {
      setServerError("Connection error. Please try again.");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#14100C]">
      {/* WebGL shader background */}
      <div className="absolute inset-0 z-0">
        <Grainient
          color1="#a76d12"
          color2="#ef9700"
          color3="#f1b53d"
          timeSpeed={0.5}
          warpStrength={1.2}
          warpFrequency={5.0}
          warpSpeed={3.0}
          warpAmplitude={50.0}
          rotationAmount={500.0}
          noiseScale={2.0}
          grainAmount={0.1}
          grainScale={2.0}
          contrast={1.5}
          zoom={0.9}
        />
      </div>
      {/* dim overlay so form contrasts */}
      <div className="absolute inset-0 z-[1] bg-black/30 pointer-events-none" />

      <button
        onClick={toggle}
        className="absolute top-5 right-5 p-2.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors cursor-pointer z-20"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4 text-white" />
        ) : (
          <Moon className="h-4 w-4 text-white" />
        )}
      </button>

      <div className="w-full max-w-[420px] px-5 relative z-10">
        {/* Brand logo — white version on dark bg, transparent background */}
        <div className="flex flex-col items-center mb-8">
          <div className="drop-shadow-2xl">
            <Image
              src="/tse-logo-white.png"
              alt="The Steam Engine Catering"
              width={220}
              height={175}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex items-center gap-2.5 mt-4">
            <span className="block w-2 h-2 rounded-full bg-[#5C4A1E]" />
            <span className="block w-2 h-2 rounded-full bg-[#EF9700]" />
          </div>
        </div>

        {/* Frosted-glass form card */}
        <div className="bg-card/85 dark:bg-card/75 border border-white/15 rounded-2xl p-8 backdrop-blur-xl shadow-2xl">
          <div className="text-center mb-7">
            <h2 className="font-heading font-bold text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
              Welcome Back
            </h2>
          </div>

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

        <p className="text-center mt-8 text-xs text-white/70 drop-shadow">
          &copy; 2026 The Steam Engine Catering
        </p>
      </div>
    </div>
  );
}
