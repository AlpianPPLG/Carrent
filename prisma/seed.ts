import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  // Clean existing data in reverse order of relationships
  await prisma.review.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.vehicle.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.user.deleteMany({});

  console.log("Database cleaned.");

  // Hash standard password for all seed users
  const hashedPassword = await bcrypt.hash("password123", 10);

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      email: "admin@carrent.com",
      password: hashedPassword,
      fullName: "Super Admin Carrent",
      role: "ADMIN",
      phone: "+62811223344",
      verified: true,
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=admin",
      address: "Jl. Sudirman No. 1",
      city: "Jakarta Pusat",
      province: "DKI Jakarta",
      zipCode: "10110",
    },
  });

  const owner = await prisma.user.create({
    data: {
      email: "fleetowner@carrent.com",
      password: hashedPassword,
      fullName: "Budi Armada Nusantara",
      role: "OWNER",
      phone: "+62812345678",
      verified: true,
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=owner",
      address: "Jl. Gatot Subroto No. 45",
      city: "Bandung",
      province: "Jawa Barat",
      zipCode: "40115",
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "customer@carrent.com",
      password: hashedPassword,
      fullName: "Alpian Syahputra",
      role: "CUSTOMER",
      phone: "+62877665544",
      verified: true,
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=customer1",
      address: "Jl. Dago Elok No. 12",
      city: "Bandung",
      province: "Jawa Barat",
      zipCode: "40135",
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      email: "customer2@carrent.com",
      password: hashedPassword,
      fullName: "Siti Rahmawati",
      role: "CUSTOMER",
      phone: "+62899887766",
      verified: true,
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=customer2",
      address: "Jl. Margonda Raya No. 99",
      city: "Depok",
      province: "Jawa Barat",
      zipCode: "16424",
    },
  });

  const driver = await prisma.user.create({
    data: {
      email: "driver@carrent.com",
      password: hashedPassword,
      fullName: "Agus Supriyadi",
      role: "DRIVER",
      phone: "+62855443322",
      verified: true,
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=driver",
      address: "Jl. Kopo No. 123",
      city: "Bandung",
      province: "Jawa Barat",
      zipCode: "40224",
    },
  });

  console.log("Users seeded successfully.");

  // 2. Create Vehicles
  const v1 = await prisma.vehicle.create({
    data: {
      ownerId: owner.id,
      name: "Toyota Avanza",
      type: "MINIVAN",
      capacity: 7,
      transmission: "AUTOMATIC",
      plate: "B 1234 ABC",
      chassis: "MHF11BK32JK09876",
      engine: "1NR-VE 1.5L",
      year: 2022,
      color: "Silver Metallic",
      pricePerDay: 500000.00,
      pricePerWeek: 3200000.00,
      pricePerMonth: 12000000.00,
      status: "ACTIVE",
      description: "Mobil keluarga sejuta umat yang sangat populer di Indonesia. Sangat nyaman, kabin luas, suspensi empuk, dan konsumsi bahan bakar yang sangat efisien untuk perjalanan dalam kota maupun luar kota.",
      features: ["AC Double Blower", "Power Steering", "USB Charging Ports", "Bluetooth Audio Connect", "ISOFIX Child Seats Anchor"],
      images: [
        "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=800",
        "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?q=80&w=800"
      ],
    },
  });

  const v2 = await prisma.vehicle.create({
    data: {
      ownerId: owner.id,
      name: "Honda CR-V Turbo",
      type: "SUV",
      capacity: 5,
      transmission: "AUTOMATIC",
      plate: "B 5678 DEF",
      chassis: "MHRRW1880JK12345",
      engine: "1.5L VTEC Turbo",
      year: 2023,
      color: "Crystal Black Pearl",
      pricePerDay: 850000.00,
      pricePerWeek: 5500000.00,
      pricePerMonth: 20000000.00,
      status: "ACTIVE",
      description: "SUV premium dengan performa mesin VTEC Turbo yang bertenaga namun tetap efisien. Dilengkapi fitur keselamatan tingkat tinggi Honda SENSING, sunroof elektrik, dan interior kulit yang sangat mewah.",
      features: ["Honda SENSING ADAS", "Panoramic Sunroof", "Leather Seats", "Wireless Phone Charger", "Apple CarPlay & Android Auto"],
      images: [
        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=800",
        "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?q=80&w=800"
      ],
    },
  });

  const v3 = await prisma.vehicle.create({
    data: {
      ownerId: owner.id,
      name: "Mitsubishi Pajero Sport",
      type: "SUV",
      capacity: 7,
      transmission: "AUTOMATIC",
      plate: "B 9012 GHI",
      chassis: "MMYF16298JK654321",
      engine: "2.4L MIVEC Turbo Diesel",
      year: 2022,
      color: "Graphite Gray Metallic",
      pricePerDay: 1000000.00,
      pricePerWeek: 6500000.00,
      pricePerMonth: 24000000.00,
      status: "ACTIVE",
      description: "SUV tangguh bermesin diesel legendaris yang handal di segala medan, baik jalanan perkotaan maupun off-road ringan. Tampilan gagah dan kabin luas yang memberikan kenyamanan maksimal bagi seluruh anggota keluarga.",
      features: ["Super Select 4WD-II", "Active Stability Control", "8-inch Color LCD Meter", "Electric Parking Brake", "Dual Zone Auto AC"],
      images: [
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=800"
      ],
    },
  });

  const v4 = await prisma.vehicle.create({
    data: {
      ownerId: owner.id,
      name: "Hyundai Ioniq 5",
      type: "LUXURY",
      capacity: 5,
      transmission: "AUTOMATIC",
      plate: "B 3456 JKL",
      chassis: "KMHCT81D0NU009876",
      engine: "Permanent Magnet Synchronous Motor",
      year: 2023,
      color: "Gravity Gold Matte",
      pricePerDay: 1600000.00,
      pricePerWeek: 10500000.00,
      pricePerMonth: 38000000.00,
      status: "ACTIVE",
      description: "Mobil listrik (EV) futuristik peraih banyak penghargaan dunia. Menawarkan kenyamanan berkendara yang senyap, akselerasi instan, ruang kabin modular bertema ramah lingkungan, serta teknologi pengisian daya ultra-cepat.",
      features: ["100% Electric Vehicle", "Vehicle-to-Load (V2L) Power", "Smart Cruise Control", "Vision Roof", "Ventilated Seats"],
      images: [
        "https://images.unsplash.com/photo-1669838089400-51b69f694291?q=80&w=800",
        "https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=800"
      ],
    },
  });

  console.log("Vehicles seeded successfully.");

  // 3. Create a Demo Booking for testing purposes
  const b1 = await prisma.booking.create({
    data: {
      customerId: customer.id,
      vehicleId: v1.id,
      startDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      endDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),   // 1 day ago
      pickupLocation: "Bandung City Center",
      dropoffLocation: "Bandung City Center",
      totalPrice: 1000000.00,
      status: "COMPLETED",
      paymentStatus: "SUCCESS",
      notes: "Sewa mobil lepas kunci untuk liburan keluarga di Bandung.",
    },
  });

  // Create payment for the booking
  await prisma.payment.create({
    data: {
      bookingId: b1.id,
      amount: 1000000.00,
      method: "TRANSFER",
      provider: "BCA Virtual Account",
      transactionId: "TX-SEEDED-10001",
      status: "SUCCESS",
      reference: "REF-COMPLETED-101",
      paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  });

  // Create review for the booking
  await prisma.review.create({
    data: {
      bookingId: b1.id,
      reviewerId: customer.id,
      vehicleId: v1.id,
      ownerId: owner.id,
      rating: 5,
      comment: "Pelayanan dari pemilik sangat baik, mobil bersih dan wangi. Performa Avanza prima saat naik ke arah Tangkuban Perahu. Sangat direkomendasikan!",
      cleanliness: 5,
      condition: 5,
      communication: 5,
      punctuality: 5,
    },
  });

  // Create an active / future booking
  const b2 = await prisma.booking.create({
    data: {
      customerId: customer2.id,
      vehicleId: v2.id,
      startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // starts in 2 days
      endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),   // ends in 5 days
      pickupLocation: "Soekarno-Hatta Airport T3",
      dropoffLocation: "Bandung City Center",
      totalPrice: 2550000.00,
      status: "CONFIRMED",
      paymentStatus: "SUCCESS",
      notes: "Mohon diantar ke Terminal 3 Kedatangan Domestik jam 10 pagi.",
    },
  });

  await prisma.payment.create({
    data: {
      bookingId: b2.id,
      amount: 2550000.00,
      method: "CARD",
      provider: "Midtrans Visa/MasterCard",
      transactionId: "TX-SEEDED-10002",
      status: "SUCCESS",
      reference: "REF-CONFIRMED-202",
      paidAt: new Date(),
    },
  });

  console.log("Demo Booking, Payment and Review seeded successfully.");

  // 4. Create Notification
  await prisma.notification.create({
    data: {
      userId: owner.id,
      type: "BOOKING_CREATED",
      title: "Pesanan Baru Masuk",
      message: "Customer Alpian Syahputra telah melakukan booking untuk Toyota Avanza selama 2 hari.",
      relatedId: b1.id,
    },
  });

  // 5. Create Documents
  await prisma.document.create({
    data: {
      userId: customer.id,
      type: "DRIVING_LICENSE",
      url: "https://via.placeholder.com/600x400.png?text=SIM+A+Customer",
      verified: true,
      expiryDate: new Date("2030-12-31"),
      verifiedBy: admin.id,
    },
  });

  await prisma.document.create({
    data: {
      userId: customer.id,
      type: "ID_CARD",
      url: "https://via.placeholder.com/600x400.png?text=KTP+Customer",
      verified: true,
      verifiedBy: admin.id,
    },
  });

  console.log("Notifications and Documents seeded successfully.");
  console.log("Seeding completed successfully! 🎉");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
