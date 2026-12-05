import { ObjectId } from "mongodb";

export const FREE_ACTIVE_SERVICE_LIMIT = 3;

export function isPremiumVendor(userDoc) {
  if (!userDoc) return false;
  const plan = String(userDoc.subscriptionPlan || "Free").trim().toLowerCase();
  if (plan !== "premium") return false;

  const subStatus = String(userDoc.subscriptionStatus || "active").trim().toLowerCase();
  if (subStatus === "cancelled" || subStatus === "expired") return false;

  if (userDoc.subscriptionExpiresAt) {
    const exp = new Date(userDoc.subscriptionExpiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() < Date.now()) {
      return false;
    }
  }

  return true;
}

export async function findVendorUser(db, vendorId, vendorEmail) {
  const usersCol = db.collection("users");
  const cleanId = String(vendorId || "").trim();
  const cleanEmail = String(vendorEmail || "").trim().toLowerCase();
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

  if (conditions.length === 0) return null;
  return usersCol.findOne({ $or: conditions });
}

export async function canVendorActivateService(db, vendorId, vendorEmail, excludeServiceId = "") {
  const vendorUser = await findVendorUser(db, vendorId, vendorEmail);
  if (isPremiumVendor(vendorUser)) {
    return { allowed: true, isPremium: true, activeCount: 0, limit: null };
  }

  const servicesCol = db.collection("services");
  const filter = {
    vendorId: String(vendorId || "").trim(),
    status: { $in: ["active", "Active"] },
  };

  if (excludeServiceId) {
    const cleanEx = String(excludeServiceId).trim();
    const orExclude = [{ id: { $ne: cleanEx } }];
    if (ObjectId.isValid(cleanEx) && String(new ObjectId(cleanEx)) === cleanEx) {
      filter._id = { $ne: new ObjectId(cleanEx) };
    } else {
      filter.id = { $ne: cleanEx };
    }
    void orExclude;
  }

  const activeCount = await servicesCol.countDocuments(filter);
  if (activeCount >= FREE_ACTIVE_SERVICE_LIMIT) {
    return {
      allowed: false,
      isPremium: false,
      activeCount,
      limit: FREE_ACTIVE_SERVICE_LIMIT,
      message: `Free plan allows a maximum of ${FREE_ACTIVE_SERVICE_LIMIT} active services. Upgrade to Premium to publish unlimited services.`,
    };
  }

  return {
    allowed: true,
    isPremium: false,
    activeCount,
    limit: FREE_ACTIVE_SERVICE_LIMIT,
  };
}