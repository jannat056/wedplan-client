import { ObjectId } from "mongodb";

export async function isUserBlocked(db, userId, email) {
  const cleanId = String(userId || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const conditions = [];

  if (cleanId) {
    conditions.push({ id: cleanId });
    if (ObjectId.isValid(cleanId) && String(new ObjectId(cleanId)) === cleanId) {
      conditions.push({ _id: new ObjectId(cleanId) });
    }
  }
  if (cleanEmail) {
    conditions.push({ email: cleanEmail });
  }

  if (conditions.length === 0) return false;

  const user = await db
    .collection("users")
    .findOne({ $or: conditions }, { projection: { isBlocked: 1 } });

  return Boolean(user?.isBlocked);
}