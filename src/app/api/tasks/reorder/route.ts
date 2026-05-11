import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { tasks } = await req.json(); // Array of { id, order }

    await prisma.$transaction(
      tasks.map((task: { id: string; order: number }) =>
        prisma.task.update({
          where: { id: task.id, userId: session.user.id },
          data: { order: task.order },
        })
      )
    );

    return NextResponse.json({ message: "Reordered successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to reorder tasks" }, { status: 500 });
  }
}
