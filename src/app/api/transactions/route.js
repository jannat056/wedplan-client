import { NextResponse } from "next/server";

function getGlobalTransactionsStore() {
  if (!globalThis.__wedplanTransactionsStore) {
    globalThis.__wedplanTransactionsStore = [
      {
        id: "TX-901",
        vendor: "Momo Inn Resort",
        plan: "Premium",
        amount: 2500,
        status: "Succeeded",
        date: "2026-11-22",
      },
    ];
  }
  return globalThis.__wedplanTransactionsStore;
}
export async function GET() {
  try {
    const transactions = getGlobalTransactionsStore();
    return NextResponse.json({ transactions }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to load transactions" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const store = getGlobalTransactionsStore();

    const newTransaction = {
      id: body.id || `TX-${Date.now().toString().slice(-5)}`,
      vendor: body.vendor || "WedPlan Vendor",
      plan: body.plan || "Premium",
      amount: Number(body.amount || 2500),
      status: body.status || "Succeeded",
      date: body.date || new Date().toISOString().slice(0, 10),
    };

    store.unshift(newTransaction);
    return NextResponse.json(
      { id: newTransaction.id, transaction: newTransaction },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to record transaction" },
      { status: 500 }
    );
  }
}