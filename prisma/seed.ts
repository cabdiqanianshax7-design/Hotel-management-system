import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function main() {
  await prisma.activityLog.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.guest.deleteMany();
  await prisma.room.deleteMany();
  await prisma.user.deleteMany();
  await prisma.settings.deleteMany();

  await prisma.settings.create({
    data: {
      id: 1,
      hotelName: "Hotel Management System",
      tagline: "Your Comfort, Our Priority",
      address: "123 Ocean Drive, Mogadishu",
      phone: "+252 61 000 0000",
      email: "info@hotel.com",
      currency: "$",
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@hotel.com",
      passwordHash: hashPassword("admin123"),
      role: "ADMIN",
      active: true,
    },
  });

  // 24 rooms: 16 Available, 6 Booked, 2 Maintenance (matches dashboard cards)
  const roomDefs: Array<{ roomNumber: string; type: string; price: number; status: string; image: string }> = [
    { roomNumber: "101", type: "Standard", price: 120, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "102", type: "Deluxe", price: 120, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "103", type: "Suite", price: 200, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "104", type: "Standard", price: 120, status: "MAINTENANCE", image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "105", type: "Deluxe", price: 120, status: "BOOKED", image: "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "106", type: "Standard", price: 120, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "107", type: "Deluxe", price: 150, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "108", type: "Suite", price: 220, status: "BOOKED", image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "109", type: "Standard", price: 120, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "110", type: "Deluxe", price: 150, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "201", type: "Standard", price: 120, status: "BOOKED", image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "202", type: "Deluxe", price: 150, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "203", type: "Suite", price: 250, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "204", type: "Standard", price: 120, status: "BOOKED", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "205", type: "Deluxe", price: 150, status: "MAINTENANCE", image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "206", type: "Standard", price: 120, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "207", type: "Suite", price: 200, status: "BOOKED", image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "208", type: "Deluxe", price: 150, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "301", type: "Standard", price: 120, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "302", type: "Deluxe", price: 150, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1591088398332-8a7791972843?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "303", type: "Suite", price: 250, status: "BOOKED", image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "304", type: "Standard", price: 120, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "305", type: "Deluxe", price: 150, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=200&q=60&auto=format&fit=crop" },
    { roomNumber: "306", type: "Standard", price: 120, status: "AVAILABLE", image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=200&q=60&auto=format&fit=crop" },
  ];

  const rooms = [] as { id: string; roomNumber: string; price: number; status: string }[];
  for (const r of roomDefs) {
    const room = await prisma.room.create({ data: r });
    rooms.push(room);
  }

  const roomByNumber = (n: string) => rooms.find((r) => r.roomNumber === n)!;

  // 28 guests: 24 checked in, 4 checked out, 2 VIP (matches dashboard/guests cards)
  const guestDefs = [
    { fullName: "Fatima Mohamed", phone: "0612345678", email: "fatima.mohamed@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Hassan Nur", phone: "0618765432", email: "hassan.nur@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Amira Yusuf", phone: "0621122334", email: "amira.yusuf@example.com", guestType: "VIP", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Abdirahman Ali", phone: "0634455667", email: "abdirahman.ali@example.com", guestType: "Regular", status: "CHECKED_OUT", photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Khadija Ahmed", phone: "0647788990", email: "khadija.ahmed@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Mohamed Abdi", phone: "0615551234", email: "mohamed.abdi@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Amina Hassan", phone: "0616662345", email: "amina.hassan@example.com", guestType: "VIP", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Yusuf Ibrahim", phone: "0617773456", email: "yusuf.ibrahim@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Zahra Osman", phone: "0618884567", email: "zahra.osman@example.com", guestType: "Regular", status: "CHECKED_OUT", photo: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Omar Farah", phone: "0619995678", email: "omar.farah@example.com", guestType: "Corporate", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=120&q=60&auto=format&fit=crop&face" },
    // +18 more to reach 28 total (24 checked in, 4 checked out, 2 VIP total)
    { fullName: "Layla Aden", phone: "0611110001", email: "layla.aden@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Ibrahim Noor", phone: "0611110002", email: "ibrahim.noor@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Hodan Said", phone: "0611110003", email: "hodan.said@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Abdi Jama", phone: "0611110004", email: "abdi.jama@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Sahra Muse", phone: "0611110005", email: "sahra.muse@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Mustafa Ali", phone: "0611110006", email: "mustafa.ali@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Nimco Barre", phone: "0611110007", email: "nimco.barre@example.com", guestType: "Regular", status: "CHECKED_OUT", photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Said Mohamed", phone: "0611110008", email: "said.mohamed@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Ifrah Warsame", phone: "0611110009", email: "ifrah.warsame@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Ahmed Duale", phone: "0611110010", email: "ahmed.duale@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Faduma Elmi", phone: "0611110011", email: "faduma.elmi@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1535295972055-1c762f4483e5?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Jamal Omar", phone: "0611110012", email: "jamal.omar@example.com", guestType: "Corporate", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1480455624313-e29b44bbfde1?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Maryan Hussein", phone: "0611110013", email: "maryan.hussein@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Bashir Salad", phone: "0611110014", email: "bashir.salad@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1463453091185-61582044d556?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Halima Gedi", phone: "0611110015", email: "halima.gedi@example.com", guestType: "Regular", status: "CHECKED_OUT", photo: "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Liban Isse", phone: "0611110016", email: "liban.isse@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Asha Dirie", phone: "0611110017", email: "asha.dirie@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1524502397800-2eeaad7c3fe5?w=120&q=60&auto=format&fit=crop&face" },
    { fullName: "Farhan Ahmed", phone: "0611110018", email: "farhan.ahmed@example.com", guestType: "Regular", status: "CHECKED_IN", photo: "https://images.unsplash.com/photo-1521119989659-a83eee488004?w=120&q=60&auto=format&fit=crop&face" },
  ];

  const guests = [] as { id: string; fullName: string }[];
  for (const g of guestDefs) {
    const guest = await prisma.guest.create({ data: g });
    guests.push(guest);
  }
  const guestByName = (n: string) => guests.find((g) => g.fullName === n)!;

  // 32 reservations: 24 checked in, 4 checked out, 2 pending, rest confirmed (totals match cards)
  // Screenshot rows: Fatima 101 Dec 30 2025 -> Dec 31 2025 Checked In
  // Hassan 102 Dec 30 2025 -> Jan 1 2026 Checked In
  // Amira 103 Dec 30 2025 -> Jan 2 2026 Checked Out
  // Abdirahman 104 Dec 31 2025 -> Jan 3 2026 Confirmed
  // Khadija 105 Jan 1 2026 -> Jan 4 2026 Pending
  const reservationDefs = [
    { guest: "Fatima Mohamed", room: "101", checkIn: "2025-12-30", checkOut: "2025-12-31", status: "CHECKED_IN", total: 120 },
    { guest: "Hassan Nur", room: "102", checkIn: "2025-12-30", checkOut: "2026-01-01", status: "CHECKED_IN", total: 240 },
    { guest: "Amira Yusuf", room: "103", checkIn: "2025-12-30", checkOut: "2026-01-02", status: "CHECKED_OUT", total: 600 },
    { guest: "Abdirahman Ali", room: "104", checkIn: "2025-12-31", checkOut: "2026-01-03", status: "CONFIRMED", total: 360 },
    { guest: "Khadija Ahmed", room: "105", checkIn: "2026-01-01", checkOut: "2026-01-04", status: "PENDING", total: 360 },
    // More to reach 32: 24 checked_in total, 4 checked_out total, 2 pending total, 2 confirmed
    { guest: "Mohamed Abdi", room: "106", checkIn: "2025-12-28", checkOut: "2025-12-30", status: "CHECKED_IN", total: 240 },
    { guest: "Amina Hassan", room: "107", checkIn: "2025-12-29", checkOut: "2025-12-31", status: "CHECKED_IN", total: 300 },
    { guest: "Yusuf Ibrahim", room: "108", checkIn: "2025-12-27", checkOut: "2025-12-30", status: "CHECKED_IN", total: 660 },
    { guest: "Zahra Osman", room: "109", checkIn: "2025-12-26", checkOut: "2025-12-28", status: "CHECKED_OUT", total: 240 },
    { guest: "Omar Farah", room: "110", checkIn: "2025-12-29", checkOut: "2026-01-01", status: "CHECKED_IN", total: 450 },
    { guest: "Layla Aden", room: "201", checkIn: "2025-12-25", checkOut: "2025-12-28", status: "CHECKED_IN", total: 360 },
    { guest: "Ibrahim Noor", room: "202", checkIn: "2025-12-28", checkOut: "2025-12-31", status: "CHECKED_IN", total: 450 },
    { guest: "Hodan Said", room: "203", checkIn: "2025-12-29", checkOut: "2026-01-01", status: "CHECKED_IN", total: 750 },
    { guest: "Abdi Jama", room: "204", checkIn: "2025-12-30", checkOut: "2026-01-01", status: "CHECKED_IN", total: 240 },
    { guest: "Sahra Muse", room: "205", checkIn: "2025-12-27", checkOut: "2025-12-29", status: "CHECKED_OUT", total: 300 },
    { guest: "Mustafa Ali", room: "206", checkIn: "2025-12-28", checkOut: "2025-12-30", status: "CHECKED_IN", total: 240 },
    { guest: "Nimco Barre", room: "207", checkIn: "2025-12-26", checkOut: "2025-12-29", status: "CHECKED_OUT", total: 600 },
    { guest: "Said Mohamed", room: "208", checkIn: "2025-12-29", checkOut: "2025-12-31", status: "CHECKED_IN", total: 300 },
    { guest: "Ifrah Warsame", room: "301", checkIn: "2025-12-30", checkOut: "2026-01-01", status: "CHECKED_IN", total: 240 },
    { guest: "Ahmed Duale", room: "302", checkIn: "2025-12-28", checkOut: "2025-12-30", status: "CHECKED_IN", total: 300 },
    { guest: "Faduma Elmi", room: "303", checkIn: "2025-12-29", checkOut: "2026-01-02", status: "CHECKED_IN", total: 1000 },
    { guest: "Jamal Omar", room: "304", checkIn: "2025-12-30", checkOut: "2026-01-01", status: "CHECKED_IN", total: 240 },
    { guest: "Maryan Hussein", room: "305", checkIn: "2025-12-27", checkOut: "2025-12-29", status: "CHECKED_IN", total: 300 },
    { guest: "Bashir Salad", room: "306", checkIn: "2025-12-29", checkOut: "2025-12-31", status: "CHECKED_IN", total: 240 },
    { guest: "Halima Gedi", room: "106", checkIn: "2025-12-20", checkOut: "2025-12-22", status: "CHECKED_IN", total: 240 },
    { guest: "Liban Isse", room: "107", checkIn: "2025-12-21", checkOut: "2025-12-23", status: "CHECKED_IN", total: 300 },
    { guest: "Asha Dirie", room: "109", checkIn: "2025-12-22", checkOut: "2025-12-24", status: "CHECKED_IN", total: 240 },
    { guest: "Farhan Ahmed", room: "110", checkIn: "2025-12-23", checkOut: "2025-12-25", status: "CHECKED_IN", total: 450 },
    { guest: "Fatima Mohamed", room: "202", checkIn: "2025-12-15", checkOut: "2025-12-17", status: "CHECKED_IN", total: 300 },
    { guest: "Hassan Nur", room: "203", checkIn: "2025-12-16", checkOut: "2025-12-18", status: "CHECKED_IN", total: 500 },
    { guest: "Omar Farah", room: "301", checkIn: "2026-01-02", checkOut: "2026-01-05", status: "CONFIRMED", total: 360 },
    { guest: "Layla Aden", room: "206", checkIn: "2026-01-03", checkOut: "2026-01-05", status: "PENDING", total: 240 },
  ];

  let paidTotal = 0;
  for (const r of reservationDefs) {
    const reservation = await prisma.reservation.create({
      data: {
        guestId: guestByName(r.guest).id,
        roomId: roomByNumber(r.room).id,
        checkIn: r.checkIn,
        checkOut: r.checkOut,
        status: r.status,
        total: r.total,
      },
    });

    // Create payments for checked_in/checked_out/confirmed to reach $3200-ish total revenue shown
    if (r.status === "CHECKED_IN" || r.status === "CHECKED_OUT" || r.status === "CONFIRMED") {
      // We'll make paid payments sum to $3200 by paying selected ones
      const shouldPay = paidTotal < 3200;
      const amount = shouldPay ? Math.min(r.total, 3200 - paidTotal) : 0;
      if (amount > 0) {
        await prisma.payment.create({
          data: {
            reservationId: reservation.id,
            amount,
            method: ["Cash", "Card", "Mobile Money", "Bank Transfer"][Math.floor(Math.random() * 4)],
            status: "PAID",
            reference: `PAY-${String(paidTotal + amount).padStart(4, "0")}`,
            paidAt: new Date(r.checkIn + "T10:00:00Z"),
          },
        });
        paidTotal += amount;
      } else {
        // still create a pending record for some
        await prisma.payment.create({
          data: {
            reservationId: reservation.id,
            amount: r.total,
            method: "Cash",
            status: "PENDING",
            reference: "",
          },
        });
      }
    } else {
      await prisma.payment.create({
        data: {
          reservationId: reservation.id,
          amount: r.total,
          method: "Cash",
          status: "PENDING",
          reference: "",
        },
      });
    }
  }

  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      action: "SEED",
      entity: "System",
      description: "Database seeded with demo hotel data",
    },
  });

  console.log("Seed complete.");
  console.log(`Rooms: ${await prisma.room.count()}`);
  console.log(`Guests: ${await prisma.guest.count()}`);
  console.log(`Reservations: ${await prisma.reservation.count()}`);
  console.log(`Paid total: ${paidTotal}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
