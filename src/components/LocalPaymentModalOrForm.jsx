"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";

const PAYMENT_METHODS = ["bKash", "Nagad", "Rocket", "Card", "Bank"];

export default function LocalPaymentForm({ booking, token, onSuccess }) {
  const [method, setMethod] = useState("bKash");
  const [transactionId, setTransactionId] = useState("");
  const [senderNumber, setSenderNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!transactionId.trim()) {
      setError("Please enter a Transaction ID.");
      return;
    }

    try {
      setLoading(true);
      const res = await apiRequest("/api/payments/submit", {
        method: "POST",
        token,
        body: {
          bookingId: booking._id,
          method,
          transactionId: transactionId.trim(),
          senderNumber: senderNumber.trim(),
        },
      });

      setTransactionId("");
      setSenderNumber("");
      if (onSuccess) {
        onSuccess(res);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-4 bg-white shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base">Local Payment Submission</h3>
        <span className="text-sm font-medium">Amount: ৳{booking.amount}</span>
      </div>

      <div>
        <label className="block text-sm mb-1">Payment Method</label>
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
        >
          {PAYMENT_METHODS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm mb-1">Transaction ID (TrxID)</label>
        <input
          type="text"
          placeholder="e.g. TRX987654321"
          value={transactionId}
          onChange={(e) => setTransactionId(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
          required
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Sender Number / Account Reference</label>
        <input
          type="text"
          placeholder="e.g. 017XXXXXXXX"
          value={senderNumber}
          onChange={(e) => setSenderNumber(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? "Submitting..." : `Pay via ${method}`}
      </button>
    </form>
  );
}