import React, { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { Vehicle } from "@/types";

interface DetailResponse {
  success: boolean;
  data: Vehicle & {
    owner?: {
      id: string;
      fullName: string;
      avatar?: string;
      verified: boolean;
    };
    averageRating?: number;
    reviewCount?: number;
    bookings?: Array<{
      id: string;
      startDate: string;
      endDate: string;
      totalPrice: string;
    }>;
    reviews?: Array<{
      id: string;
      rating: number;
      comment: string;
      createdAt: string;
      reviewer: {
        fullName: string;
        avatar?: string;
      };
    }>;
  };
}

export default function VehicleDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [vehicle, setVehicle] = useState<DetailResponse["data"] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchVehicle = async () => {
      try {
        const response = await fetch(`/api/vehicles/${id}`);
        const result: DetailResponse = await response.json();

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
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat detail kendaraan...</p>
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

  const images = vehicle.images as string[] | null;
  const mainImage = images?.[0] || "/placeholder-vehicle.jpg";
  const pricePerDay = Number(vehicle.pricePerDay).toLocaleString("id-ID");

  return (
    <>
      <Head>
        <title>{vehicle.name} - CARRENT</title>
        <meta
          name="description"
          content={vehicle.description || vehicle.name}
        />
      </Head>

      <div className="bg-gray-50 py-8 min-h-screen">
        <div className="max-w-7xl mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-6 text-sm text-gray-600">
            <Link href="/" className="hover:text-gray-900">
              Home
            </Link>
            {" / "}
            <Link href="/vehicles" className="hover:text-gray-900">
              Kendaraan
            </Link>
            {" / "}
            <span className="text-gray-900 font-medium">{vehicle.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Image Gallery */}
              <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
                <div className="relative h-96 w-full bg-gray-200">
                  <Image
                    src={mainImage}
                    alt={vehicle.name}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Vehicle Info */}
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {vehicle.name}
                </h1>
                <p className="text-gray-600 mb-4">Plat: {vehicle.plate}</p>

                {/* Rating */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <span key={i}>★</span>
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    {vehicle.averageRating} ({vehicle.reviewCount} review)
                  </span>
                </div>

                {/* Features */}
                <h3 className="font-bold text-lg mb-3 text-gray-900">
                  Spesifikasi
                </h3>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="border rounded-lg p-4">
                    <p className="text-gray-600 text-sm">Kapasitas</p>
                    <p className="font-bold text-lg">
                      {vehicle.capacity} Kursi
                    </p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-gray-600 text-sm">Transmisi</p>
                    <p className="font-bold text-lg capitalize">
                      {vehicle.transmission}
                    </p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-gray-600 text-sm">Tahun</p>
                    <p className="font-bold text-lg">{vehicle.year}</p>
                  </div>
                  <div className="border rounded-lg p-4">
                    <p className="text-gray-600 text-sm">Warna</p>
                    <p className="font-bold text-lg capitalize">
                      {vehicle.color || "-"}
                    </p>
                  </div>
                </div>

                {/* Description */}
                {vehicle.description && (
                  <>
                    <h3 className="font-bold text-lg mb-3 text-gray-900">
                      Deskripsi
                    </h3>
                    <p className="text-gray-600 mb-6">{vehicle.description}</p>
                  </>
                )}

                {/* Features */}
                {vehicle.features &&
                  Array.isArray(vehicle.features) &&
                  vehicle.features.length > 0 && (
                    <>
                      <h3 className="font-bold text-lg mb-3 text-gray-900">
                        Fasilitas
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {vehicle.features.map((feature: string, i: number) => (
                          <div
                            key={i}
                            className="flex items-center text-gray-700"
                          >
                            <span className="text-green-600 mr-2">✓</span>
                            {feature}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
              </div>

              {/* Reviews */}
              {vehicle.reviews && vehicle.reviews.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="font-bold text-lg mb-4 text-gray-900">
                    Review Pengguna
                  </h3>
                  <div className="space-y-4">
                    {vehicle.reviews.map((review) => (
                      <div key={review.id} className="border-b pb-4">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-medium text-gray-900">
                              {review.reviewer.fullName}
                            </p>
                            <div className="flex text-yellow-400 text-sm">
                              {[...Array(5)].map((_, i) => (
                                <span
                                  key={i}
                                  className={
                                    i < review.rating ? "" : "text-gray-300"
                                  }
                                >
                                  ★
                                </span>
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString(
                              "id-ID",
                            )}
                          </p>
                        </div>
                        <p className="text-gray-600">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Price Card */}
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
                <div className="mb-6">
                  <div className="text-4xl font-bold text-blue-600">
                    Rp{pricePerDay}
                  </div>
                  <p className="text-gray-600">per hari</p>
                </div>

                <button
                  onClick={() =>
                    router.push(`/bookings/create?vehicleId=${vehicle.id}`)
                  }
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition mb-3"
                >
                  Pesan Sekarang
                </button>

                <button
                  onClick={() => router.push("/vehicles")}
                  className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
                >
                  Lihat Lainnya
                </button>

                {/* Owner Info */}
                {vehicle.owner && (
                  <div className="border-t mt-6 pt-6">
                    <p className="text-gray-600 text-sm mb-3">
                      Pemilik Kendaraan
                    </p>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                      <div>
                        <p className="font-bold text-gray-900">
                          {vehicle.owner.fullName}
                        </p>
                        {vehicle.owner.verified && (
                          <p className="text-xs text-green-600 font-medium">
                            ✓ Terverifikasi
                          </p>
                        )}
                      </div>
                    </div>
                    <button className="w-full border border-blue-600 text-blue-600 py-2 rounded-lg font-medium hover:bg-blue-50 transition">
                      Hubungi Pemilik
                    </button>
                  </div>
                )}

                {/* Status */}
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-900">
                    Status: <span className="font-bold">{vehicle.status}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
