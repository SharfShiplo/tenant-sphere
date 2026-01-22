export const planCatalog = {
  FREE: { priceId: null, seatLimit: 3 },
  PRO: { priceId: "price_pro", seatLimit: 25 },
  ENTERPRISE: { priceId: "price_enterprise", seatLimit: 9999 }
};

export type PlanKey = keyof typeof planCatalog;
