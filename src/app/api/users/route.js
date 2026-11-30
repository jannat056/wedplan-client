import { NextResponse } from "next/server";

function getGlobalUsersStore() {
  if (!globalThis.__wedplanUsersStore) {
    globalThis.__wedplanUsersStore = [
      {
        id: "U-1",
        name: "Nusrat Jahan",
        email: "nusrat@mail.com",
        role: "Customer",
        isBlocked: false,
      },
      {
        id: "U-2",
        name: "Momo Inn Resort",
        email: "momoinn@mail.com",
        role: "Vendor",
        isBlocked: false,
      },
      {
        id: "U-3",
        name: "Admin Lead",
        email: "admin@wedplan.com",
        role: "Admin",
        isBlocked: false,
      },
    ];
  }
  return globalThis.__wedplanUsersStore;
}
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const roleParam = searchParams.get("role");
    const qParam = (searchParams.get("q") || "").trim().toLowerCase();

    let list = getGlobalUsersStore();

    if (roleParam && roleParam.toLowerCase() !== "all") {
      list = list.filter(
        (u) => String(u.role || "").toLowerCase() === roleParam.toLowerCase()
      );
    }

    if (qParam) {
      list = list.filter(
        (u) =>
          String(u.name || "").toLowerCase().includes(qParam) ||
          String(u.email || "").toLowerCase().includes(qParam)
      );
    }

    return NextResponse.json({ users: list }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to load users" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const store = getGlobalUsersStore();

    const newUser = {
      id: body.id || `U-${Date.now().toString().slice(-4)}`,
      name: body.name || "WedPlan User",
      email: body.email || "",
      role: body.role || "Customer",
      isBlocked: Boolean(body.isBlocked),
    };

    store.unshift(newUser);
    return NextResponse.json({ id: newUser.id, user: newUser }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to create user" },
      { status: 500 }
    );
  }
}
