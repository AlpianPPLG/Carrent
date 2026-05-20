import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/router";
import { Button, Input } from "@/components/atoms";

const bookingSchema = z.object({
  startDate: z.string().nonempty("Tanggal mulai harus diisi"),
  endDate: z.string().nonempty("Tanggal selesai harus diisi"),
  pickupLocation: z.string().optional(),
  dropoffLocation: z.string().optional(),
  insuranceAmount: z.number().optional().default(0),
  addOnsCost: z.number().optional().default(0),
  notes: z.string().optional(),
});

type BookingFormInputs = z.infer<typeof bookingSchema>;

interface BookingFormProps {
  vehicleId: string;
  pricePerDay: number;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  vehicleId,
  pricePerDay,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pricing, setPricing] = useState<any>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BookingFormInputs>({
    resolver: zodResolver(bookingSchema),
  });

  const startDate = watch("startDate");
  const endDate = watch("endDate");
  const insuranceAmount = watch("insuranceAmount") || 0;
  const addOnsCost = watch("addOnsCost") || 0;

  // Calculate days and price on date change
  React.useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const days = Math.ceil(
        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (days > 0) {
        const basePrice = days * pricePerDay;
        const totalPrice = basePrice + insuranceAmount + addOnsCost;

        setPricing({
          days,
          pricePerDay,
          basePrice,
          insuranceAmount,
          addOnsCost,
          totalPrice,
        });
      }
    }
  }, [startDate, endDate, pricePerDay, insuranceAmount, addOnsCost]);

  const onSubmit = async (data: BookingFormInputs) => {
    setError(null);
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/auth/login");
        return;
      }

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          vehicleId,
          ...data,
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || "Booking gagal");
        return;
      }

      // Redirect to booking confirmation
      router.push(`/bookings/${result.data.booking.id}`);
    } catch (err) {
      setError("Terjadi kesalahan saat membuat booking");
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

      {/* Date Range */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          {...register("startDate")}
          type="date"
          label="Tanggal Mulai"
          min={new Date().toISOString().split("T")[0]}
          error={errors.startDate?.message}
        />
        <Input
          {...register("endDate")}
          type="date"
          label="Tanggal Selesai"
          min={startDate || new Date().toISOString().split("T")[0]}
          error={errors.endDate?.message}
        />
      </div>

      {/* Locations */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          {...register("pickupLocation")}
          type="text"
          label="Lokasi Pickup"
          placeholder="Lokasi pickup"
        />
        <Input
          {...register("dropoffLocation")}
          type="text"
          label="Lokasi Dropoff"
          placeholder="Lokasi dropoff"
        />
      </div>

      {/* Addons */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          {...register("insuranceAmount", { valueAsNumber: true })}
          type="number"
          label="Asuransi (Rp)"
          placeholder="0"
        />
        <Input
          {...register("addOnsCost", { valueAsNumber: true })}
          type="number"
          label="Biaya Tambahan (Rp)"
          placeholder="0"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Catatan
        </label>
        <textarea
          {...register("notes")}
          placeholder="Catatan tambahan..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        />
      </div>

      {/* Price Summary */}
      {pricing && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Harga ({pricing.days} hari)</span>
              <span className="font-medium">
                Rp{pricing.basePrice.toLocaleString("id-ID")}
              </span>
            </div>
            {pricing.insuranceAmount > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">Asuransi</span>
                <span className="font-medium">
                  Rp{pricing.insuranceAmount.toLocaleString("id-ID")}
                </span>
              </div>
            )}
            {pricing.addOnsCost > 0 && (
              <div className="flex justify-between">
                <span className="text-gray-600">Biaya Tambahan</span>
                <span className="font-medium">
                  Rp{pricing.addOnsCost.toLocaleString("id-ID")}
                </span>
              </div>
            )}
            <div className="border-t pt-2 flex justify-between font-bold text-lg text-blue-600">
              <span>Total</span>
              <span>Rp{pricing.totalPrice.toLocaleString("id-ID")}</span>
            </div>
          </div>
        </div>
      )}

      <Button
        type="submit"
        disabled={loading || !pricing}
        isLoading={loading}
        variant="primary"
        className="w-full py-3 text-base font-bold"
      >
        Lanjutkan ke Pembayaran
      </Button>
    </form>
  );
};
