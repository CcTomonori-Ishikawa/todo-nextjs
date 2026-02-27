import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // ユーザー3名
  const suzuki = await prisma.user.upsert({
    where: { email: "suzuki@example.com" },
    update: {},
    create: {
      name: "鈴木一郎",
      email: "suzuki@example.com",
      passwordHash: await bcrypt.hash("password123", 10),
      role: "manager",
      department: "営業部",
    },
  });
  console.log(`User: ${suzuki.name} (${suzuki.role})`);

  const yamada = await prisma.user.upsert({
    where: { email: "yamada@example.com" },
    update: {},
    create: {
      name: "山田太郎",
      email: "yamada@example.com",
      passwordHash: await bcrypt.hash("password123", 10),
      role: "sales",
      department: "営業1課",
    },
  });
  console.log(`User: ${yamada.name} (${yamada.role})`);

  const sasaki = await prisma.user.upsert({
    where: { email: "sasaki@example.com" },
    update: {},
    create: {
      name: "佐々木花子",
      email: "sasaki@example.com",
      passwordHash: await bcrypt.hash("password123", 10),
      role: "sales",
      department: "営業2課",
    },
  });
  console.log(`User: ${sasaki.name} (${sasaki.role})`);

  // 顧客3社
  const customer1 = await prisma.customer.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "佐藤",
      companyName: "○○商事",
      phone: "03-1234-5678",
      email: "sato@example.com",
      address: "東京都千代田区丸の内1-1-1",
    },
  });
  console.log(`Customer: ${customer1.companyName}`);

  const customer2 = await prisma.customer.upsert({
    where: { id: 2 },
    update: {},
    create: {
      name: "田中",
      companyName: "△△工業",
      phone: "06-1234-5678",
      email: "tanaka@example.com",
      address: "大阪府大阪市北区梅田2-2-2",
    },
  });
  console.log(`Customer: ${customer2.companyName}`);

  const customer3 = await prisma.customer.upsert({
    where: { id: 3 },
    update: {},
    create: {
      name: "高橋",
      companyName: "□□物産",
      phone: "052-123-4567",
      email: "takahashi@example.com",
      address: "愛知県名古屋市中区栄3-3-3",
    },
  });
  console.log(`Customer: ${customer3.companyName}`);

  // 山田太郎の日報3件
  // 1. 下書き (draft)
  const report1 = await prisma.dailyReport.upsert({
    where: { userId_reportDate: { userId: yamada.id, reportDate: new Date("2026-02-26") } },
    update: {},
    create: {
      userId: yamada.id,
      reportDate: new Date("2026-02-26"),
      problem: "○○商事への見積もりの値引き幅について相談したい",
      plan: "○○商事の見積もり作成、△△工業へ電話",
      status: "draft",
    },
  });

  await prisma.visitRecord.deleteMany({ where: { dailyReportId: report1.id } });
  await prisma.visitRecord.create({
    data: {
      dailyReportId: report1.id,
      customerId: customer1.id,
      content: "新商品の提案を実施。前向きに検討いただける様子。",
      sortOrder: 1,
    },
  });
  console.log(`Report: ${report1.reportDate.toISOString().split("T")[0]} (draft)`);

  // 2. 提出済み (submitted)
  const report2 = await prisma.dailyReport.upsert({
    where: { userId_reportDate: { userId: yamada.id, reportDate: new Date("2026-02-25") } },
    update: {},
    create: {
      userId: yamada.id,
      reportDate: new Date("2026-02-25"),
      problem: "△△工業の納期調整が必要",
      plan: "△△工業に電話で納期確認",
      status: "submitted",
    },
  });

  await prisma.visitRecord.deleteMany({ where: { dailyReportId: report2.id } });
  await prisma.visitRecord.create({
    data: {
      dailyReportId: report2.id,
      customerId: customer2.id,
      content: "定期訪問。来月の発注について確認。",
      sortOrder: 1,
    },
  });
  await prisma.visitRecord.create({
    data: {
      dailyReportId: report2.id,
      customerId: customer3.id,
      content: "新規案件のヒアリング。要件をまとめて提案書を作成予定。",
      sortOrder: 2,
    },
  });
  console.log(`Report: ${report2.reportDate.toISOString().split("T")[0]} (submitted)`);

  // 3. 承認済み (approved) + コメント
  const report3 = await prisma.dailyReport.upsert({
    where: { userId_reportDate: { userId: yamada.id, reportDate: new Date("2026-02-24") } },
    update: {},
    create: {
      userId: yamada.id,
      reportDate: new Date("2026-02-24"),
      problem: "□□物産の契約更新について確認が必要",
      plan: "□□物産へ契約更新の案内を送付",
      status: "approved",
    },
  });

  await prisma.visitRecord.deleteMany({ where: { dailyReportId: report3.id } });
  await prisma.visitRecord.create({
    data: {
      dailyReportId: report3.id,
      customerId: customer1.id,
      content: "見積もりを提出。来週中に回答をいただける予定。",
      sortOrder: 1,
    },
  });
  await prisma.visitRecord.create({
    data: {
      dailyReportId: report3.id,
      customerId: customer3.id,
      content: "契約更新の打ち合わせ。条件面で調整が必要。",
      sortOrder: 2,
    },
  });

  // コメント（上長から）
  await prisma.comment.deleteMany({ where: { dailyReportId: report3.id } });
  await prisma.comment.create({
    data: {
      dailyReportId: report3.id,
      userId: suzuki.id,
      content: "値引きは最大10%まで。見積もりできたらレビューします。",
    },
  });
  console.log(`Report: ${report3.reportDate.toISOString().split("T")[0]} (approved + comment)`);

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
