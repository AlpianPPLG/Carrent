import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { VehicleCard } from "@/components/molecules/VehicleCard";
import { VehicleFilters } from "@/components/molecules/VehicleFilters";
import { Vehicle } from "@/types";

interface ListResponse {
  success: boolean;
  data: {
    vehicles: Vehicle[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      pages: number;
    };
  };
}

const vehicleTypes = ["SEDAN", "SUV", "MINIVAN", "TRUCK", "LUXURY"];

export default function VehiclesPage() {
  const router = useRouter();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0,
  });

  const currentPage = parseInt((router.query.page as string) || "1");

  useEffect(() => {
    const fetchVehicles = async () => {
      setLoading(true);
      try {
        const queryString = new URLSearchParams({
          page: String(currentPage),
          limit: "10",
          ...(router.query.type && { type: router.query.type as string }),
          ...(router.query.search && { search: router.query.search as string }),
          ...(router.query.minPrice && {
            minPrice: router.query.minPrice as string,
          }),
          ...(router.query.maxPrice && {
            maxPrice: router.query.maxPrice as string,
          }),
        }).toString();

        const response = await fetch(`/api/vehicles?${queryString}`);
        const result: ListResponse = await response.json();

        if (result.success) {
          setVehicles(result.data.vehicles);
          setPagination(result.data.pagination);
        }
      } catch (error) {
        console.error("Error fetching vehicles:", error);
      } finally {
        setLoading(false);
      }
    };

    if (router.isReady) {
      fetchVehicles();
    }
  }, [router.isReady, router.query, currentPage]);

  return (
    <>
      <Head>
        <title>Daftar Kendaraan - CARRENT</title>
        <meta
          name="description"
          content="Jelajahi daftar kendaraan yang tersedia"
        />
      </Head>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Daftar Kendaraan
            </h1>
            <p className="text-gray-600 mt-2">
              Temukan kendaraan impian Anda dengan harga terbaik
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar Filters */}
            <div className="lg:col-span-1">
              <VehicleFilters vehicleTypes={vehicleTypes} />
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Loading */}
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Memuat kendaraan...</p>
                  </div>
                </div>
              )}

              {/* No Results */}
              {!loading && vehicles.length === 0 && (
                <div className="bg-white rounded-lg shadow-md p-8 text-center">
                  <p className="text-gray-600 text-lg mb-4">
                    Tidak ada kendaraan ditemukan
                  </p>
                  <Link
                    href="/vehicles"
                    className="text-blue-600 hover:underline"
                  >
                    Lihat semua kendaraan
                  </Link>
                </div>
              )}

              {/* Results Info */}
              {!loading && vehicles.length > 0 && (
                <div className="mb-4 text-sm text-gray-600">
                  Menampilkan {vehicles.length} dari {pagination.total}{" "}
                  kendaraan
                </div>
              )}

              {/* Vehicle Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {vehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>

              {/* Pagination */}
              {!loading && pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      if (currentPage > 1) {
                        router.push({
                          pathname: router.pathname,
                          query: { ...router.query, page: currentPage - 1 },
                        });
                      }
                    }}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Sebelumnya
                  </button>

                  {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                    .slice(
                      Math.max(0, currentPage - 2),
                      Math.min(pagination.pages, currentPage + 1),
                    )
                    .map((page) => (
                      <button
                        key={page}
                        onClick={() => {
                          router.push({
                            pathname: router.pathname,
                            query: { ...router.query, page },
                          });
                        }}
                        className={`px-4 py-2 rounded-lg ${
                          currentPage === page
                            ? "bg-blue-600 text-white"
                            : "border border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                  <button
                    onClick={() => {
                      if (currentPage < pagination.pages) {
                        router.push({
                          pathname: router.pathname,
                          query: { ...router.query, page: currentPage + 1 },
                        });
                      }
                    }}
                    disabled={currentPage === pagination.pages}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    Selanjutnya
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
