import { prisma } from "@/lib/prisma";

interface CreateNotificationData {
  type: string;
  title: string;
  message: string;
  relatedId?: string;
}

export const notificationService = {
  // Create notification
  async createNotification(userId: string, data: CreateNotificationData) {
    const notification = await prisma.notification.create({
      data: {
        userId,
        type: data.type,
        title: data.title,
        message: data.message,
        relatedId: data.relatedId,
        read: false,
      },
    });

    return notification;
  },

  // Get user notifications
  async getUserNotifications(
    userId: string,
    page: number = 1,
    limit: number = 10,
    unreadOnly: boolean = false,
  ) {
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (unreadOnly) where.read = false;

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
    ]);

    return {
      notifications,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  // Mark notification as read
  async markAsRead(id: string, userId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw new Error("Notification not found");
    }

    if (notification.userId !== userId) {
      throw new Error("Unauthorized");
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: {
        read: true,
        readAt: new Date(),
      },
    });

    return updated;
  },

  // Mark all notifications as read
  async markAllAsRead(userId: string) {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        read: false,
      },
      data: {
        read: true,
        readAt: new Date(),
      },
    });

    return result;
  },

  // Get unread count
  async getUnreadCount(userId: string) {
    const count = await prisma.notification.count({
      where: {
        userId,
        read: false,
      },
    });

    return count;
  },

  // Delete notification
  async deleteNotification(id: string, userId: string) {
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw new Error("Notification not found");
    }

    if (notification.userId !== userId) {
      throw new Error("Unauthorized");
    }

    await prisma.notification.delete({
      where: { id },
    });

    return { message: "Notification deleted" };
  },

  // Create booking-related notifications
  async notifyBookingCreated(bookingId: string, ownerId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        vehicle: true,
        customer: true,
      },
    });

    if (!booking) throw new Error("Booking not found");

    // Notify owner
    await this.createNotification(ownerId, {
      type: "BOOKING_CREATED",
      title: "New Booking",
      message: `${booking.customer.fullName} booked ${booking.vehicle.name} for ${booking.startDate.toLocaleDateString()} to ${booking.endDate.toLocaleDateString()}`,
      relatedId: bookingId,
    });
  },

  // Notify payment received
  async notifyPaymentReceived(bookingId: string, ownerId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        vehicle: true,
        customer: true,
      },
    });

    if (!booking) throw new Error("Booking not found");

    // Notify owner
    await this.createNotification(ownerId, {
      type: "PAYMENT_RECEIVED",
      title: "Payment Received",
      message: `Payment of Rp${booking.totalPrice.toLocaleString()} received from ${booking.customer.fullName}`,
      relatedId: bookingId,
    });
  },

  // Notify booking completed
  async notifyBookingCompleted(bookingId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        vehicle: true,
        customer: true,
      },
    });

    if (!booking) throw new Error("Booking not found");

    // Notify customer
    await this.createNotification(booking.customerId, {
      type: "BOOKING_COMPLETED",
      title: "Booking Completed",
      message: `Your booking for ${booking.vehicle.name} has been completed. Please leave a review!`,
      relatedId: bookingId,
    });

    // Notify owner
    await this.createNotification(booking.vehicle.ownerId, {
      type: "BOOKING_COMPLETED",
      title: "Booking Completed",
      message: `Booking of ${booking.vehicle.name} by ${booking.customer.fullName} has been completed`,
      relatedId: bookingId,
    });
  },

  // Notify booking cancelled
  async notifyBookingCancelled(bookingId: string, reason?: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        vehicle: true,
        customer: true,
      },
    });

    if (!booking) throw new Error("Booking not found");

    const reasonText = reason ? ` (${reason})` : "";

    // Notify customer
    await this.createNotification(booking.customerId, {
      type: "BOOKING_CANCELLED",
      title: "Booking Cancelled",
      message: `Your booking for ${booking.vehicle.name} has been cancelled${reasonText}`,
      relatedId: bookingId,
    });

    // Notify owner
    await this.createNotification(booking.vehicle.ownerId, {
      type: "BOOKING_CANCELLED",
      title: "Booking Cancelled",
      message: `Booking of ${booking.vehicle.name} by ${booking.customer.fullName} has been cancelled${reasonText}`,
      relatedId: bookingId,
    });
  },

  // Clean up old notifications
  async cleanupOldNotifications(daysOld: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.notification.deleteMany({
      where: {
        createdAt: { lt: cutoffDate },
        read: true,
      },
    });

    return result;
  },
};
