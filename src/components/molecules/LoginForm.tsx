import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { Button, Input } from "@/components/atoms";

const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

type LoginFormInputs = z.infer<typeof loginSchema>;

export const LoginForm: React.FC = () => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormInputs) => {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Login gagal");
        return;
      }

      // Store token
      localStorage.setItem("token", result.data.token);

      // Update auth context
      login(result.data.user, result.data.token);

      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err) {
      setError("Terjadi kesalahan saat login");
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

      <Button
        type="submit"
        disabled={loading}
        isLoading={loading}
        variant="primary"
        className="w-full"
      >
        Login
      </Button>

      <div className="text-center text-sm">
        Belum punya akun?{" "}
        <Link href="/auth/register" className="text-blue-600 hover:underline">
          Daftar di sini
        </Link>
      </div>
    </form>
  );
};
