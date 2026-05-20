import React from "react";
import { useRouter } from "next/router";

interface FiltersProps {
  vehicleTypes: string[];
}

export const VehicleFilters: React.FC<FiltersProps> = ({ vehicleTypes }) => {
  const router = useRouter();
  const { type, search, minPrice, maxPrice } = router.query;

  const handleFilterChange = (key: string, value: string) => {
    const newQuery = {
      ...router.query,
      [key]: value || undefined,
      page: "1", // Reset to first page
    };

    // Remove empty values
    Object.keys(newQuery).forEach(
      (key) => newQuery[key] === undefined && delete newQuery[key],
    );

    router.push({
      pathname: router.pathname,
      query: newQuery,
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    handleFilterChange("search", value);
  };

  const clearFilters = () => {
    router.push(router.pathname);
  };

  const hasActiveFilters = type || search || minPrice || maxPrice;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      {/* Search */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cari Kendaraan
        </label>
        <input
          type="text"
          placeholder="Nama kendaraan atau plat..."
          value={(search as string) || ""}
          onChange={handleSearchChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Type Filter */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tipe Kendaraan
        </label>
        <select
          value={(type as string) || ""}
          onChange={(e) => handleFilterChange("type", e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">Semua Tipe</option>
          {vehicleTypes.map((t) => (
            <option key={t} value={t}>
              {t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Harga Min (Rp)
          </label>
          <input
            type="number"
            placeholder="0"
            value={(minPrice as string) || ""}
            onChange={(e) => handleFilterChange("minPrice", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Harga Max (Rp)
          </label>
          <input
            type="number"
            placeholder="999999"
            value={(maxPrice as string) || ""}
            onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
          >
            Hapus Filter
          </button>
        )}
      </div>
    </div>
  );
};
