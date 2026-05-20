import { prisma } from "@/lib/prisma";
import { Decimal } from "@prisma/client/runtime/library";
import { PaymentStatus, BookingStatus } from "@prisma/client";

interface ProcessPaymentData {
  bookingId: string;
  method: "CARD" | "TRANSFER" | "EWALLET" | "OTHER";
  reference?: string;
}

export const paymentService = {
  // Process payment
  async processPayment(userId: string, data: ProcessPaymentData) {
    const { bookingId, method, reference } = data;

    // Get booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        customer: true,
        vehicle: true,
      },
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    // Check if user is the customer
    if (booking.customerId !== userId) {
      throw new Error("You can only pay for your own bookings");
    }

    // Check if already paid
    if (booking.paymentStatus === "SUCCESS") {
      throw new Error("Booking already paid");
    }

    // Check if booking is cancelled
    if (booking.status === "CANCELLED") {
      throw new Error("Cannot pay for cancelled booking");
    }

    // Create or update payment
    let payment = await prisma.payment.findUnique({
      where: { bookingId },
    });

    if (payment) {
      // Update existing payment
      payment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          method,
          reference: reference || null,
          status: "PENDING",
          updatedAt: new Date(),
        },
      });
    } else {
      // Create new payment
      payment = await prisma.payment.create({
        data: {
          bookingId,
          amount: booking.totalPrice,
          method,
          provider: "manual", // For local testing
          reference: reference || null,
          status: "PENDING",
        },
      });
    }

    // For local testing: auto-approve payments
    const isTestMode = process.env.NODE_ENV === "development";

    if (isTestMode) {
      // Auto-approve payment in development
      payment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "SUCCESS" as PaymentStatus,
          transactionId: `TEST-${Date.now()}`,
          paidAt: new Date(),
        },
      });

      // Update booking status
      await prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: "CONFIRMED" as BookingStatus,
          paymentStatus: "SUCCESS" as PaymentStatus,
        },
      });
    }

    return {
      payment,
      booking: {
        id: booking.id,
        status: booking.status,
        totalPrice: booking.totalPrice,
      },
    };
  },

  // Get payment status
  async getPaymentStatus(bookingId: string, userId: string, userRole: string) {
    const payment = await prisma.payment.findUnique({
      where: { bookingId },
      include: {
        booking: {
          select: {
            id: true,
            status: true,
            totalPrice: true,
            customer: {
              select: {
                id: true,
              },
            },
          },
        },
      },
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    // Check authorization
    if (payment.booking.customer.id !== userId && userRole !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    return payment;
  },

  // Verify payment (from payment gateway webhook)
  async verifyPayment(
    bookingId: string,
    status: PaymentStatus,
    transactionId?: string,
  ) {
    // Get payment
    const payment = await prisma.payment.findUnique({
      where: { bookingId },
      include: {
        booking: true,
      },
    });

    if (!payment) {
      throw new Error("Payment not found");
    }

    // Update payment status
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: status as PaymentStatus,
        transactionId: transactionId || payment.transactionId,
        paidAt: status === "SUCCESS" ? new Date() : null,
      },
    });

    // Update booking status based on payment status
    let bookingStatus: BookingStatus = payment.booking.status as BookingStatus;
    let paymentStatus: PaymentStatus = status;

    if (status === "SUCCESS") {
      bookingStatus = "CONFIRMED" as BookingStatus;
      paymentStatus = "SUCCESS" as PaymentStatus;
    } else if (status === "FAILED") {
      bookingStatus = "PENDING_PAYMENT" as BookingStatus;
      paymentStatus = "FAILED" as PaymentStatus;
    }

    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: bookingStatus,
        paymentStatus: paymentStatus,
      },
    });

    return updatedPayment;
  },

  // Get payment history
  async getPaymentHistory(
    userId: string,
    userRole: string,
    limit: number = 10,
  ) {
    const where: any = {};

    if (userRole === "CUSTOMER") {
      where.booking = {
        customerId: userId,
      };
    } else if (userRole === "OWNER") {
      where.booking = {
        vehicle: {
          ownerId: userId,
        },
      };
    }

    const payments = await prisma.payment.findMany({
      where,
      include: {
        booking: {
          select: {
            id: true,
            startDate: true,
            endDate: true,
            vehicle: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return payments;
  },

  // Calculate refund
  async calculateRefund(bookingId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        payment: true,
      },
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    if (!booking.payment || booking.payment.status !== "SUCCESS") {
      throw new Error("No successful payment found for this booking");
    }

    // Calculate refund based on cancellation timing
    const now = new Date();
    const startDate = new Date(booking.startDate);
    const daysDiff = Math.floor(
      (startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );

    let refundPercentage = 0;

    if (daysDiff >= 7) {
      refundPercentage = 100; // Full refund if cancelled 7+ days before
    } else if (daysDiff >= 3) {
      refundPercentage = 75; // 75% refund if cancelled 3-7 days before
    } else if (daysDiff >= 1) {
      refundPercentage = 50; // 50% refund if cancelled 1-3 days before
    } else {
      refundPercentage = 0; // No refund if cancelled less than 24 hours before
    }

    const refundAmount =
      (Number(booking.payment.amount) * refundPercentage) / 100;

    return {
      originalAmount: Number(booking.payment.amount),
      refundPercentage,
      refundAmount: Number(refundAmount.toFixed(2)),
      policy: this.getRefundPolicy(daysDiff),
    };
  },

  // Get refund policy based on days before booking
  getRefundPolicy(daysDiff: number): string {
    if (daysDiff >= 7) {
      return "Full refund (cancelled 7+ days before)";
    } else if (daysDiff >= 3) {
      return "75% refund (cancelled 3-7 days before)";
    } else if (daysDiff >= 1) {
      return "50% refund (cancelled 1-3 days before)";
    } else {
      return "No refund (cancelled less than 24 hours before)";
    }
  },

  // Get revenue statistics
  async getRevenueStats(ownerId: string) {
    const payments = await prisma.payment.findMany({
      where: {
        booking: {
          vehicle: {
            ownerId,
          },
        },
        status: "SUCCESS",
      },
      include: {
        booking: {
          select: {
            createdAt: true,
          },
        },
      },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);

    const thisMonthRevenue = payments
      .filter((p) => {
        const paymentDate = new Date(p.booking.createdAt);
        const now = new Date();
        return (
          paymentDate.getMonth() === now.getMonth() &&
          paymentDate.getFullYear() === now.getFullYear()
        );
      })
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const thisWeekRevenue = payments
      .filter((p) => {
        const paymentDate = new Date(p.booking.createdAt);
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return paymentDate >= weekAgo;
      })
      .reduce((sum, p) => sum + Number(p.amount), 0);

    return {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      thisMonthRevenue: Number(thisMonthRevenue.toFixed(2)),
      thisWeekRevenue: Number(thisWeekRevenue.toFixed(2)),
      paymentCount: payments.length,
    };
  },
};
