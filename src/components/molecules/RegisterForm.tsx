import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { Button, Input } from "@/components/atoms";

const registerSchema = z
  .object({
    fullName: z.string().min(3, "Nama minimal 3 karakter"),
    email: z.string().email("Email tidak valid"),
    password: z.string().min(6, "Password minimal 6 karakter"),
    confirmPassword: z.string().min(6, "Konfirmasi password tidak valid"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password tidak cocok",
    path: ["confirmPassword"],
  });

type RegisterFormInputs = z.infer<typeof registerSchema>;

export const RegisterForm: React.FC<{ userType?: "CUSTOMER" | "OWNER" }> = ({
  userType = "CUSTOMER",
}) => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormInputs>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormInputs) => {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: data.fullName,
          email: data.email,
          password: data.password,
          role: userType,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Registrasi gagal");
        return;
      }

      // Store token
      localStorage.setItem("token", result.data.token);

      // Update auth context
      login(result.data.user, result.data.token);

      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err) {
      setError("Terjadi kesalahan saat registrasi");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <Input
        {...register("fullName")}
        type="text"
        label="Nama Lengkap"
        placeholder="John Doe"
        error={errors.fullName?.message}
      />

      <Input
        {...register("email")}
        type="email"
        label="Email"
        placeholder="your@email.com"
        error={errors.email?.message}
      />

      <Input
        {...register("password")}
        type="password"
        label="Password"
        placeholder="••••••"
        error={errors.password?.message}
      />

      <Input
        {...register("confirmPassword")}
        type="password"
        label="Konfirmasi Password"
        placeholder="••••••"
        error={errors.confirmPassword?.message}
      />

      <Button
        type="submit"
        disabled={loading}
        isLoading={loading}
        variant="primary"
        className="w-full"
      >
        Daftar
      </Button>

      <div className="text-center text-sm">
        Sudah punya akun?{" "}
        <Link href="/auth/login" className="text-blue-600 hover:underline">
          Login di sini
        </Link>
      </div>
    </form>
  );
};
