import { verifyAdminToken } from "@shared/firebase/adminApp";
import { SESSION_COOKIE_NAME } from "@shared/firebase/lib/constants";
import { cookies } from "next/headers";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const MAX_FILE_SIZE = 4 * 1024 * 1024;

export async function POST(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ")
    ? header.slice(7)
    : (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!await verifyAdminToken(token)) {
    return NextResponse.json({ error: "Доступ заборонено" }, { status: 403 });
  }
  try {
    const formData = await request.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error: "Файл не знайдено",
        },
        {
          status: 400,
        },
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error: "Дозволені формати: PNG, JPG, WEBP",
        },
        {
          status: 400,
        },
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error: "Максимальний розмір файлу — 4 MB",
        },
        {
          status: 400,
        },
      );
    }

    const blob = await put(`books/covers/${file.name}`, file, {
      access: "public",
      addRandomSuffix: true,
    });

    return NextResponse.json({
      url: blob.url,
    });
  } catch (error) {
    console.error("Blob upload error:", error);

    return NextResponse.json(
      {
        error: "Не вдалося завантажити зображення",
      },
      {
        status: 500,
      },
    );
  }
}
