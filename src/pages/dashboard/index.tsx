import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { CustomerDashboard } from "@/components/organisms/CustomerDashboard";
import { OwnerDashboard } from "@/components/organisms/OwnerDashboard";
import Link from "next/link";

interface User {
  id: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "OWNER" | "ADMIN";
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/auth/login");
          return;
        }

        const response = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
          localStorage.removeItem("token");
          router.push("/auth/login");
          return;
        }

        const data = await response.json();
        if (data.success) {
          setUser(data.data);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        router.push("/auth/login");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!user) {
    return null;
  }

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      CUSTOMER: "Penyewa",
      OWNER: "Pemilik",
      ADMIN: "Admin",
    };
    return labels[role] || role;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow p-8 text-white">
          <h1 className="text-3xl font-bold">Selamat Datang, {user.name}!</h1>
          <p className="mt-2 text-blue-100">
            {getRoleLabel(user.role)} · {user.email}
          </p>
        </div>

        {/* Role-specific Dashboard */}
        {user.role === "CUSTOMER" && <CustomerDashboard userId={user.id} />}
        {user.role === "OWNER" && <OwnerDashboard userId={user.id} />}
        {user.role === "ADMIN" && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Admin Dashboard
            </h2>
            <p className="text-gray-600 mb-4">
              Fitur admin dashboard belum tersedia.
            </p>
            <div className="space-y-2">
              <Link
                href="/admin/users"
                className="block text-blue-600 hover:underline"
              >
                Kelola Pengguna
              </Link>
              <Link
                href="/admin/bookings"
                className="block text-blue-600 hover:underline"
              >
                Kelola Booking
              </Link>
              <Link
                href="/admin/vehicles"
                className="block text-blue-600 hover:underline"
              >
                Kelola Kendaraan
              </Link>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Aksi Cepat</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/vehicles"
              className="block p-4 border border-gray-200 rounded-lg hover:border-blue-600 hover:bg-blue-50 transition"
            >
              <div className="text-blue-600 font-semibold">Cari Kendaraan</div>
              <p className="text-sm text-gray-600">Jelajahi armada lengkap</p>
            </Link>
            <Link
              href="/bookings"
              className="block p-4 border border-gray-200 rounded-lg hover:border-blue-600 hover:bg-blue-50 transition"
            >
              <div className="text-blue-600 font-semibold">Lihat Booking</div>
              <p className="text-sm text-gray-600">Riwayat penyewaan</p>
            </Link>
            <Link
              href="/profile"
              className="block p-4 border border-gray-200 rounded-lg hover:border-blue-600 hover:bg-blue-50 transition"
            >
              <div className="text-blue-600 font-semibold">Profil</div>
              <p className="text-sm text-gray-600">Atur akun Anda</p>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
