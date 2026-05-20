import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Vehicle } from "@/types";

interface VehicleCardProps {
  vehicle: Vehicle & {
    owner?: {
      id: string;
      fullName: string;
      avatar?: string;
    };
    _count?: {
      bookings: number;
      reviews: number;
    };
  };
  showOwner?: boolean;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({
  vehicle,
  showOwner = true,
}) => {
  // Get first image or placeholder
  const images = vehicle.images as string[] | null;
  const imageUrl = images?.[0] || "/placeholder-vehicle.jpg";

  // Get type label
  const typeLabel = vehicle.type?.toUpperCase() || "VEHICLE";

  // Format price
  const pricePerDay = Number(vehicle.pricePerDay).toLocaleString("id-ID");

  return (
    <Link href={`/vehicles/${vehicle.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition overflow-hidden cursor-pointer">
        {/* Image */}
        <div className="relative h-48 w-full bg-gray-200 overflow-hidden">
          <Image
            src={imageUrl}
            alt={vehicle.name}
            fill
            className="object-cover group-hover:scale-105 transition"
          />
          <div className="absolute top-3 right-3">
            <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium">
              {typeLabel}
            </span>
          </div>
          {vehicle.status !== "ACTIVE" && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <span className="bg-red-600 text-white px-4 py-2 rounded font-medium">
                {vehicle.status === "MAINTENANCE"
                  ? "Dalam Perbaikan"
                  : "Tidak Tersedia"}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Vehicle Name */}
          <h3 className="font-bold text-gray-900 text-lg mb-1">
            {vehicle.name}
          </h3>

          {/* Plate */}
          <p className="text-sm text-gray-500 mb-3">Plat: {vehicle.plate}</p>

          {/* Specs */}
          <div className="grid grid-cols-3 gap-2 mb-3 text-xs text-gray-600">
            <div>
              <p className="text-gray-500">Kapasitas</p>
              <p className="font-medium">{vehicle.capacity} seat</p>
            </div>
            <div>
              <p className="text-gray-500">Transmisi</p>
              <p className="font-medium capitalize">{vehicle.transmission}</p>
            </div>
            <div>
              <p className="text-gray-500">Tahun</p>
              <p className="font-medium">{vehicle.year}</p>
            </div>
          </div>

          {/* Price */}
          <div className="border-t pt-3 mb-3">
            <p className="text-lg font-bold text-blue-600">
              Rp{pricePerDay}
              <span className="text-xs text-gray-500 font-normal">/hari</span>
            </p>
          </div>

          {/* Owner Info */}
          {showOwner && vehicle.owner && (
            <div className="flex items-center gap-2 pb-3 border-b">
              <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-600">Pemilik</p>
                <p className="font-medium text-sm truncate">
                  {vehicle.owner.fullName}
                </p>
              </div>
            </div>
          )}

          {/* Stats */}
          {vehicle._count && (
            <div className="flex gap-4 text-xs text-gray-600">
              <div>
                <p className="font-medium">{vehicle._count.bookings}</p>
                <p>Booking</p>
              </div>
              <div>
                <p className="font-medium">{vehicle._count.reviews}</p>
                <p>Review</p>
              </div>
            </div>
          )}

          {/* CTA */}
          <button className="w-full mt-4 bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition">
            Lihat Detail
          </button>
        </div>
      </div>
    </Link>
  );
};
