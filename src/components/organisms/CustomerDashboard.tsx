import React, { useEffect, useState } from "react";
import Link from "next/link";

interface Booking {
  id: string;
  startDate: string;
  endDate: string;
  status: string;
  totalPrice: string;
  vehicle?: {
    name: string;
    plate: string;
  };
}

interface Stats {
  total: number;
  completed: number;
  cancelled: number;
  pending: number;
}

export const CustomerDashboard: React.FC<{ userId: string }> = ({ userId }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        // Fetch bookings
        const bookingsRes = await fetch("/api/bookings?page=1&limit=5", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const bookingsData = await bookingsRes.json();
        if (bookingsData.success) {
          setBookings(bookingsData.data.bookings);
        }

        // Fetch stats
        const statsRes = await fetch("/api/bookings/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const statsData = await statsRes.json();
        if (statsData.success) {
          setStats(statsData.data);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-green-100 text-green-800";
      case "PENDING_PAYMENT":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      case "COMPLETED":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      CONFIRMED: "Dikonfirmasi",
      PENDING_PAYMENT: "Menunggu Pembayaran",
      CANCELLED: "Dibatalkan",
      COMPLETED: "Selesai",
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm">Total Booking</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              {stats.total}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm">Selesai</div>
            <div className="text-3xl font-bold text-green-600 mt-2">
              {stats.completed}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm">Pending</div>
            <div className="text-3xl font-bold text-yellow-600 mt-2">
              {stats.pending}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm">Dibatalkan</div>
            <div className="text-3xl font-bold text-red-600 mt-2">
              {stats.cancelled}
            </div>
          </div>
        </div>
      )}

      {/* Bookings */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900">Booking Saya</h2>
            <Link
              href="/vehicles"
              className="text-blue-600 hover:underline text-sm"
            >
              Pesan Kendaraan Baru
            </Link>
          </div>
        </div>

        <div className="divide-y">
          {bookings.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              Anda belum memiliki booking apapun
            </div>
          ) : (
            bookings.map((booking) => (
              <div key={booking.id} className="p-6 hover:bg-gray-50 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">
                      {booking.vehicle?.name || "Kendaraan"}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Plat: {booking.vehicle?.plate}
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                      {new Date(booking.startDate).toLocaleDateString("id-ID")}{" "}
                      - {new Date(booking.endDate).toLocaleDateString("id-ID")}
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                        booking.status,
                      )}`}
                    >
                      {getStatusLabel(booking.status)}
                    </span>
                    <p className="text-lg font-bold text-gray-900 mt-2">
                      Rp{Number(booking.totalPrice).toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Link
                    href={`/bookings/${booking.id}`}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    Detail
                  </Link>
                  {booking.status === "PENDING_PAYMENT" && (
                    <Link
                      href={`/payments/${booking.id}`}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Bayar
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {bookings.length > 0 && (
          <div className="p-6 border-t">
            <Link
              href="/bookings"
              className="text-blue-600 hover:underline text-sm"
            >
              Lihat Semua Booking
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
