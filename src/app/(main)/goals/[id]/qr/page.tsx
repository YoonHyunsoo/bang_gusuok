import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { QRStickerPrint } from "@/components/qr/QRStickerPrint";
import { headers } from "next/headers";

export default async function QRPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;
  const goal = await prisma.goal.findFirst({
    where: { id, userId: session.user.id, isActive: true },
  });

  if (!goal) notFound();

  const headersList = await headers();
  const host = headersList.get("host") ?? "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https" : "http";
  const baseUrl = `${protocol}://${host}`;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 print:hidden">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3">
          <Link href={`/goals/${goal.id}`} className="p-2 rounded-xl hover:bg-gray-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="font-bold text-lg">QR 스티커</h1>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-6">
        <QRStickerPrint
          goal={{
            id: goal.id,
            title: goal.title,
            icon: goal.icon,
            color: goal.color,
            qrToken: goal.qrToken,
          }}
          baseUrl={baseUrl}
        />
      </div>
    </div>
  );
}
