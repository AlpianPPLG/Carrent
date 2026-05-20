import React, { useEffect, useState } from "react";
import Link from "next/link";

interface Vehicle {
  id: string;
  name: string;
  plate: string;
  type: string;
  pricePerDay: string;
  status: string;
  bookingCount?: number;
  totalEarnings?: string;
}

interface RevenueStats {
  totalRevenue: number;
  thisMonth: number;
  thisWeek: number;
}

interface IncomingBooking {
  id: string;
  startDate: string;
  status: string;
  vehicle?: {
    name: string;
    plate: string;
  };
  customer?: {
    name: string;
  };
}

export const OwnerDashboard: React.FC<{ userId: string }> = ({ userId }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [revenue, setRevenue] = useState<RevenueStats | null>(null);
  const [incomingBookings, setIncomingBookings] = useState<IncomingBooking[]>(
    [],
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        // Fetch vehicles
        const vehiclesRes = await fetch("/api/vehicles?limit=10", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const vehiclesData = await vehiclesRes.json();
        if (vehiclesData.success) {
          setVehicles(vehiclesData.data.vehicles);
        }

        // Fetch revenue stats
        const revenueRes = await fetch("/api/payments/revenue-stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const revenueData = await revenueRes.json();
        if (revenueData.success) {
          setRevenue(revenueData.data);
        }

        // Fetch incoming bookings
        const bookingsRes = await fetch(
          "/api/bookings?status=PENDING_PAYMENT,CONFIRMED&limit=5",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const bookingsData = await bookingsRes.json();
        if (bookingsData.success) {
          setIncomingBookings(bookingsData.data.bookings);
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
      case "ACTIVE":
        return "bg-green-100 text-green-800";
      case "MAINTENANCE":
        return "bg-yellow-100 text-yellow-800";
      case "INACTIVE":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      ACTIVE: "Aktif",
      MAINTENANCE: "Perawatan",
      INACTIVE: "Tidak Aktif",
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
      {/* Revenue Stats */}
      {revenue && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm">Total Penghasilan</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">
              Rp{revenue.totalRevenue.toLocaleString("id-ID")}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm">Bulan Ini</div>
            <div className="text-3xl font-bold text-green-600 mt-2">
              Rp{revenue.thisMonth.toLocaleString("id-ID")}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm">Minggu Ini</div>
            <div className="text-3xl font-bold text-blue-600 mt-2">
              Rp{revenue.thisWeek.toLocaleString("id-ID")}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vehicles Fleet */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow">
          <div className="border-b p-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Armada Saya</h2>
              <Link
                href="/vehicles/new"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
              >
                Tambah Kendaraan
              </Link>
            </div>
          </div>

          <div className="divide-y">
            {vehicles.length === 0 ? (
              <div className="p-6 text-center text-gray-600">
                Anda belum memiliki kendaraan apapun
              </div>
            ) : (
              vehicles.map((vehicle) => (
                <div
                  key={vehicle.id}
                  className="p-6 hover:bg-gray-50 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900">
                        {vehicle.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Plat: {vehicle.plate} · Tipe: {vehicle.type}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Harga/hari: Rp
                        {Number(vehicle.pricePerDay).toLocaleString("id-ID")}
                      </p>
                    </div>

                    <div className="text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          vehicle.status,
                        )}`}
                      >
                        {getStatusLabel(vehicle.status)}
                      </span>
                      <p className="text-sm text-gray-600 mt-2">
                        {vehicle.bookingCount || 0} booking
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Link
                      href={`/vehicles/${vehicle.id}/edit`}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/vehicles/${vehicle.id}`}
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Lihat
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Incoming Bookings */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b p-6">
            <h2 className="text-xl font-bold text-gray-900">Booking Masuk</h2>
          </div>

          <div className="divide-y max-h-96 overflow-y-auto">
            {incomingBookings.length === 0 ? (
              <div className="p-6 text-center text-gray-600 text-sm">
                Tidak ada booking masuk
              </div>
            ) : (
              incomingBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="p-4 hover:bg-gray-50 transition"
                >
                  <h4 className="font-semibold text-gray-900 text-sm">
                    {booking.vehicle?.name}
                  </h4>
                  <p className="text-xs text-gray-600">
                    {booking.customer?.name}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {new Date(booking.startDate).toLocaleDateString("id-ID")}
                  </p>
                  <span className="inline-block mt-2 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                    {booking.status}
                  </span>
                </div>
              ))
            )}
          </div>

          {incomingBookings.length > 0 && (
            <div className="p-4 border-t">
              <Link
                href="/bookings"
                className="text-blue-600 hover:underline text-sm"
              >
                Lihat Semua
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
