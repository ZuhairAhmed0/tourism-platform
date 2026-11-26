// ⚠️ كل ما يخص مقدمي الخدمة والأسعار والهواتف في هذا الملف بيانات تجريبية.
// ⚠️ مواعيد العمل ورسوم الدخول وحالة الطريق يجب مراجعتها من مصادر حقيقية قبل التسليم،
//    ولا تضعوا "سالك" إلا عن تأكد (الوضع الأمني يؤثر على الوصول لعدة مناطق).
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// معرّف حساب provider تجريبي من Clerk (يبدأ بـ user_) ليرى خدمات وحجوزات في العرض
const DEMO_PROVIDER_ID = process.env.DEMO_PROVIDER_ID || null;

async function main() {
  // 1) حذف البيانات القديمة بالترتيب (الحجوزات ثم الخدمات ثم المناطق)
  await prisma.providerRequest.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.localService.deleteMany();
  await prisma.destination.deleteMany();

  // 2) المناطق مع خدماتها (create متداخل)
  const meroe = await prisma.destination.create({
    data: {
      name: "أهرامات البجراوية (مروي)",
      state: "نهر النيل",
      description:
        "مقبرة ملوك مملكة كوش القديمة، وتضم عشرات الأهرامات الصغيرة الحادة الزوايا وسط الصحراء. أُدرجت ضمن مواقع التراث العالمي لليونسكو.",
      imageUrl: "/images/meroe.webp",
      openingHours: "من 8 صباحاً إلى 5 مساءً",
      entryFee: "5,000 ج.س للفرد",
      roadStatus: "وعر",
      nearbyFacilities: "سكن بسيط ومطاعم في مدينة شندي، وأقرب مستشفى في شندي.",
      services: {
        create: [
          {
            providerName: "عثمان إدريس",
            serviceType: "مرشد محلي",
            description: "جولة مع مرشد من أهل المنطقة تشرح تاريخ الأهرامات وقصة الملوك والملكات.",
            price: 15000,
            phone: "+249900000101",
            isVerified: true,
            isAvailable: true,
            ownerId: DEMO_PROVIDER_ID, // يربطه بحساب الـ provider التجريبي
          },
          {
            providerName: "آمنة محمد الحسن",
            serviceType: "أكل شعبي",
            description: "وجبة غداء سودانية من الكسرة والملاح والعصيدة تُقدَّم في بيت الأسرة.",
            price: 8000,
            phone: "+249900000102",
            isVerified: true,
            isAvailable: true,
          },
          {
            providerName: "الطيب عبد الله",
            serviceType: "مواصلات محلية",
            description: "توصيل بسيارة دفع رباعي من شندي إلى الأهرامات والعودة.",
            price: 40000,
            phone: "+249900000103",
            isVerified: false,
            isAvailable: true,
          },
        ],
      },
    },
    include: { services: true },
  });

  const barkal = await prisma.destination.create({
    data: {
      name: "جبل البركل",
      state: "الشمالية",
      description:
        "جبل صغير مسطح القمة عند مدينة كريمة، كان مركزاً دينياً للحضارة الكوشية. حوله معابد وأهرامات وآثار تُروى عندها قصص آلهة النوبة القديمة.",
      imageUrl: "/images/barkal.webp",
      openingHours: "من 7 صباحاً إلى 6 مساءً",
      entryFee: "6,000 ج.س للفرد",
      roadStatus: "سالك",
      nearbyFacilities: "نزل وبيوت ضيافة في كريمة، ومطاعم شعبية، ومستشفى كريمة.",
      services: {
        create: [
          {
            providerName: "سعاد أحمد",
            serviceType: "ضيافة ريفية",
            description: "مبيت في بيت نوبي تقليدي على ضفة النيل مع إفطار وشاي بالنعناع.",
            price: 25000,
            phone: "+249900000104",
            isVerified: true,
            isAvailable: true,
          },
          {
            providerName: "حسن كرار",
            serviceType: "مرشد محلي",
            description: "تسلّق الجبل عند الغروب مع شرح للمعابد والنقوش.",
            price: 12000,
            phone: "+249900000105",
            isVerified: true,
            isAvailable: true,
          },
          {
            providerName: "الطيب عبد الله",
            serviceType: "مواصلات محلية",
            description: "رحلة بالسيارة بين كريمة ومواقع النوري وجبل البركل.",
            price: 30000,
            phone: "+249900000103",
            isVerified: false,
            isAvailable: false,
          },
        ],
      },
    },
    include: { services: true },
  });

  const suakin = await prisma.destination.create({
    data: {
      name: "سواكن",
      state: "البحر الأحمر",
      description:
        "ميناء تاريخي قديم على البحر الأحمر، فيه بيوت من الحجر المرجاني وأزقة عتيقة. تشعر فيه بتاريخ التجارة والحجاج عبر القرون.",
      imageUrl: "/images/suakin.webp",
      openingHours: "طوال اليوم",
      entryFee: "مجاني",
      roadStatus: "يُنصح بالتأكد قبل السفر",
      nearbyFacilities: "فنادق ومطاعم في بورتسودان، وأقرب مستشفى في بورتسودان.",
      services: {
        create: [
          {
            providerName: "مريم عوض",
            serviceType: "أكل شعبي",
            description: "سمك مشوي وسلطة وخبز بحري على الطريقة المحلية.",
            price: 10000,
            phone: "+249900000106",
            isVerified: true,
            isAvailable: true,
          },
          {
            providerName: "يوسف آدم",
            serviceType: "مرشد محلي",
            description: "جولة مشياً بين البيوت القديمة والميناء مع حكايات أهل البحر.",
            price: 14000,
            phone: "+249900000107",
            isVerified: false,
            isAvailable: true,
          },
          {
            providerName: "إبراهيم همد",
            serviceType: "مواصلات محلية",
            description: "توصيل من بورتسودان إلى سواكن ذهاباً وإياباً.",
            price: 20000,
            phone: "+249900000108",
            isVerified: true,
            isAvailable: true,
          },
        ],
      },
    },
    include: { services: true },
  });

  await prisma.destination.create({
    data: {
      name: "جزيرة توتي",
      state: "الخرطوم",
      description:
        "جزيرة نيلية عند ملتقى النيلين الأزرق والأبيض. تشتهر بالمزارع والبساتين وبحياة هادئة وسط العاصمة.",
      imageUrl: "/images/tuti.jpg",
      openingHours: "طوال اليوم",
      entryFee: "مجاني",
      roadStatus: "يُنصح بالتأكد قبل السفر",
      nearbyFacilities: "مقاهٍ ومحلات صغيرة داخل الجزيرة، والمستشفيات في الخرطوم.",
      services: {
        create: [
          {
            providerName: "فاطمة سليمان",
            serviceType: "ضيافة ريفية",
            description: "جلسة ضيافة في بستان على النيل مع فواكه الموسم.",
            price: 12000,
            phone: "+249900000109",
            isVerified: true,
            isAvailable: true,
          },
          {
            providerName: "علي دفع الله",
            serviceType: "مواصلات محلية",
            description: "عبور بالمعدية وجولة بالدراجة حول الجزيرة.",
            price: 6000,
            phone: "+249900000110",
            isVerified: false,
            isAvailable: true,
          },
          {
            providerName: "بشرى عمر",
            serviceType: "أكل شعبي",
            description: "فطور سوداني (فول وطعمية وكبدة) في بيت العائلة.",
            price: 7000,
            phone: "+249900000111",
            isVerified: false,
            isAvailable: true,
          },
        ],
      },
    },
    include: { services: true },
  });

  await prisma.destination.create({
    data: {
      name: "جبل مرة",
      state: "وسط دارفور",
      description:
        "سلسلة جبال بركانية في قلب دارفور، مناخها معتدل وفيها شلالات وبحيرة فوهة دريبة. من أجمل الطبيعة في السودان.",
      imageUrl: "/images/jebel-marra.webp",
      openingHours: "طوال اليوم (نهاراً فقط)",
      entryFee: "حسب المنطقة، يُحدد محلياً",
      roadStatus: "مغلق مؤقتاً",
      nearbyFacilities: "بيوت ضيافة في القرى المحيطة، وأقرب مستشفى في زالنجي.",
      services: {
        create: [
          {
            providerName: "خالد أبكر",
            serviceType: "مرشد محلي",
            description: "مرشد من أهل الجبل للمسارات والشلالات (عند فتح الطريق).",
            price: 18000,
            phone: "+249900000112",
            isVerified: true,
            isAvailable: true,
          },
          {
            providerName: "نادية جمعة",
            serviceType: "ضيافة ريفية",
            description: "مبيت في بيت قروي مع وجبات من منتجات المزرعة.",
            price: 22000,
            phone: "+249900000113",
            isVerified: false,
            isAvailable: true,
          },
          {
            providerName: "عبد الرحمن موسى",
            serviceType: "أكل شعبي",
            description: "عصيدة بملاح الويكة مع لبن طازج.",
            price: 9000,
            phone: "+249900000114",
            isVerified: true,
            isAvailable: true,
          },
        ],
      },
    },
    include: { services: true },
  });

  // 3) ثلاثة حجوزات تجريبية بحالات مختلفة
  await prisma.booking.createMany({
    data: [
      {
        serviceId: meroe.services[0].id, // عثمان إدريس
        touristName: "محمد الأمين",
        touristPhone: "+249900000201",
        visitDate: new Date("2026-12-15"),
        guestsCount: 3,
        notes: "نرغب في الوصول وقت الشروق",
        status: "pending",
      },
      {
        serviceId: barkal.services[0].id, // سعاد أحمد
        touristName: "ريم عبد القادر",
        touristPhone: "+249900000202",
        visitDate: new Date("2026-12-20"),
        guestsCount: 2,
        notes: null,
        status: "accepted",
      },
      {
        serviceId: suakin.services[1].id, // يوسف آدم
        touristName: "طارق حسين",
        touristPhone: "+249900000203",
        visitDate: new Date("2026-12-28"),
        guestsCount: 5,
        notes: "معنا طفلان",
        status: "rejected",
      },
    ],
  });

  console.log("تمت تعبئة قاعدة البيانات ✅");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());