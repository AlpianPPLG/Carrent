import { prisma } from "@/lib/prisma";

interface CreateReviewData {
  bookingId: string;
  rating: number;
  comment?: string;
}

export const reviewService = {
  // Create review
  async createReview(userId: string, data: CreateReviewData) {
    const { bookingId, rating, comment } = data;

    // Validate rating
    if (rating < 1 || rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }

    // Get booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        vehicle: true,
      },
    });

    if (!booking) {
      throw new Error("Booking not found");
    }

    // Check if user is the customer
    if (booking.customerId !== userId) {
      throw new Error("You can only review your own bookings");
    }

    // Check if booking is completed
    if (booking.status !== "COMPLETED") {
      throw new Error("You can only review completed bookings");
    }

    // Check if already reviewed
    const existing = await prisma.review.findUnique({
      where: { bookingId },
    });

    if (existing) {
      throw new Error("You have already reviewed this booking");
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        bookingId,
        vehicleId: booking.vehicleId,
        ownerId: booking.vehicle.ownerId,
        reviewerId: userId,
        rating,
        comment: comment || null,
      },
      include: {
        reviewer: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return review;
  },

  // Get vehicle reviews
  async getVehicleReviews(
    vehicleId: string,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { vehicleId },
        skip,
        take: limit,
        include: {
          reviewer: {
            select: {
              id: true,
              fullName: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.review.count({ where: { vehicleId } }),
    ]);

    // Calculate average rating
    const avgRating =
      reviews.length > 0
        ? (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          ).toFixed(1)
        : 0;

    return {
      reviews,
      averageRating: Number(avgRating),
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  // Get user reviews
  async getUserReviews(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { reviewerId: userId },
        skip,
        take: limit,
        include: {
          vehicle: {
            select: {
              id: true,
              name: true,
              plate: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.review.count({ where: { reviewerId: userId } }),
    ]);

    return {
      reviews,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  },

  // Update review
  async updateReview(
    id: string,
    userId: string,
    data: Partial<CreateReviewData>,
  ) {
    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new Error("Review not found");
    }

    // Check if user is the reviewer
    if (review.reviewerId !== userId) {
      throw new Error("You can only edit your own reviews");
    }

    // Validate rating if provided
    if (data.rating && (data.rating < 1 || data.rating > 5)) {
      throw new Error("Rating must be between 1 and 5");
    }

    // Update review
    const updated = await prisma.review.update({
      where: { id },
      data: {
        ...(data.rating && { rating: data.rating }),
        ...(data.comment && { comment: data.comment }),
      },
      include: {
        reviewer: {
          select: {
            fullName: true,
            avatar: true,
          },
        },
      },
    });

    return updated;
  },

  // Delete review
  async deleteReview(id: string, userId: string) {
    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new Error("Review not found");
    }

    // Check if user is the reviewer or admin
    if (review.reviewerId !== userId) {
      throw new Error("You can only delete your own reviews");
    }

    // Delete review
    await prisma.review.delete({
      where: { id },
    });

    return { message: "Review deleted successfully" };
  },

  // Get vehicle rating summary
  async getVehicleRatingSummary(vehicleId: string) {
    const reviews = await prisma.review.findMany({
      where: { vehicleId },
    });

    if (reviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingDistribution: {
          5: 0,
          4: 0,
          3: 0,
          2: 0,
          1: 0,
        },
      };
    }

    const ratingDistribution = {
      5: reviews.filter((r) => r.rating === 5).length,
      4: reviews.filter((r) => r.rating === 4).length,
      3: reviews.filter((r) => r.rating === 3).length,
      2: reviews.filter((r) => r.rating === 2).length,
      1: reviews.filter((r) => r.rating === 1).length,
    };

    const averageRating = (
      reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    ).toFixed(1);

    return {
      averageRating: Number(averageRating),
      totalReviews: reviews.length,
      ratingDistribution,
    };
  },
};


