import React, { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import { BookingForm } from "@/components/molecules/BookingForm";
import { Vehicle } from "@/types";

interface VehicleResponse {
  success: boolean;
  data: Vehicle;
}

export default function CreateBookingPage() {
  const router = useRouter();
  const { vehicleId } = router.query;
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!vehicleId) return;

    const fetchVehicle = async () => {
      try {
        const response = await fetch(`/api/vehicles/${vehicleId}`);
        const result: VehicleResponse = await response.json();

        if (result.success) {
          setVehicle(result.data);
        }
      } catch (error) {
        console.error("Error fetching vehicle:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicle();
  }, [vehicleId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat informasi kendaraan...</p>
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600 text-lg mb-4">
            Kendaraan tidak ditemukan
          </p>
          <Link href="/vehicles" className="text-blue-600 hover:underline">
            Kembali ke daftar kendaraan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Pesan {vehicle.name} - CARRENT</title>
      </Head>

      <div className="bg-gray-50 py-8 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-6 text-sm text-gray-600">
            <Link href="/vehicles" className="hover:text-gray-900">
              Kendaraan
            </Link>
            {" / "}
            <Link
              href={`/vehicles/${vehicle.id}`}
              className="hover:text-gray-900"
            >
              {vehicle.name}
            </Link>
            {" / "}
            <span className="text-gray-900 font-medium">Pesan</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">
                  Pesan Kendaraan
                </h1>
                <BookingForm
                  vehicleId={vehicle.id}
                  pricePerDay={Number(vehicle.pricePerDay)}
                />
              </div>
            </div>

            {/* Vehicle Summary */}
            <div>
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                <h3 className="font-bold text-lg text-gray-900 mb-4">
                  Ringkasan
                </h3>

                <div className="space-y-4">
                  <div>
                    <p className="text-gray-600 text-sm">Kendaraan</p>
                    <p className="font-bold text-gray-900">{vehicle.name}</p>
                  </div>

                  <div>
                    <p className="text-gray-600 text-sm">Plat</p>
                    <p className="font-bold text-gray-900">{vehicle.plate}</p>
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-gray-600 text-sm">Harga per Hari</p>
                    <p className="font-bold text-xl text-blue-600">
                      Rp{Number(vehicle.pricePerDay).toLocaleString("id-ID")}
                    </p>
                  </div>

                  <div className="bg-blue-50 p-3 rounded text-sm text-blue-900">
                    <p className="font-medium mb-2">Tips Booking:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>Pilih tanggal dengan hati-hati</li>
                      <li>Tambahkan asuransi untuk keamanan</li>
                      <li>Pembayaran akan diproses segera</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
