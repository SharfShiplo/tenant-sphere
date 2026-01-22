import { stripe } from "../../config/stripe.js";
import type Stripe from "stripe";
import { prisma } from "../../db/prisma.js";
import { ApiError } from "../../utils/errors.js";
import { planCatalog, type PlanKey } from "./billing.config.js";

const getPriceId = (plan: PlanKey) => {
  const envKey = `STRIPE_PRICE_${plan}`;
  return (process.env[envKey] as string | undefined) ?? planCatalog[plan].priceId;
};

const resolveOrgStatus = (subscriptionStatus: string) => {
  return subscriptionStatus === "active" || subscriptionStatus === "trialing" ? "ACTIVE" : "SUSPENDED";
};

export const createSubscription = async (organizationId: string, plan: PlanKey, seats: number) => {
  const organization = await prisma.organization.findUnique({ where: { id: organizationId } });
  if (!organization) {
    throw new ApiError(404, "Organization not found");
  }
  const priceId = getPriceId(plan);
  if (!priceId) {
    throw new ApiError(400, "Plan unavailable");
  }
  if (seats > planCatalog[plan].seatLimit) {
    throw new ApiError(400, "Seat limit exceeds plan");
  }
  const memberCount = await prisma.membership.count({ where: { organizationId } });
  if (seats < memberCount) {
    throw new ApiError(400, "Seat count below current members");
  }

  const customer =
    organization.stripeCustomerId ??
    (await stripe.customers
      .create({ name: organization.name })
      .then((c) => c.id));

  const subscription = await stripe.subscriptions.create({
    customer,
    items: [{ price: priceId, quantity: seats }],
    payment_behavior: "default_incomplete",
    expand: ["latest_invoice.payment_intent"]
  });

  await prisma.organization.update({
    where: { id: organizationId },
    data: {
      stripeCustomerId: customer,
      stripeSubscriptionId: subscription.id,
      planTier: plan,
      seatLimit: planCatalog[plan].seatLimit,
      status: resolveOrgStatus(subscription.status)
    }
  });

  await prisma.subscription.create({
    data: {
      organizationId,
      planTier: plan,
      status: subscription.status,
      quantity: seats,
      currentPeriodEnd: subscription.current_period_end
        ? new Date(subscription.current_period_end * 1000)
        : null
    }
  });

  return subscription;
};

export const handleSubscriptionUpdated = async (subscription: Stripe.Subscription) => {
  const org = await prisma.organization.findFirst({
    where: { stripeSubscriptionId: subscription.id }
  });
  if (!org) {
    return null;
  }
  const plan =
    (Object.keys(planCatalog).find((key) =>
      subscription.items.data.some((item) => item.price.id === getPriceId(key as PlanKey))
    ) as PlanKey) ?? org.planTier;

  const memberCount = await prisma.membership.count({ where: { organizationId: org.id } });
  const targetStatus =
    memberCount > planCatalog[plan].seatLimit ? "SUSPENDED" : resolveOrgStatus(subscription.status);

  await prisma.organization.update({
    where: { id: org.id },
    data: {
      planTier: plan,
      seatLimit: planCatalog[plan].seatLimit,
      status: targetStatus
    }
  });

  await prisma.subscription.updateMany({
    where: { organizationId: org.id },
    data: {
      status: subscription.status,
      quantity: subscription.items.data[0]?.quantity ?? 1,
      currentPeriodEnd: subscription.current_period_end
        ? new Date(subscription.current_period_end * 1000)
        : null
    }
  });

  return org.id;
};

export const handleSubscriptionDeleted = async (subscription: Stripe.Subscription) => {
  const org = await prisma.organization.findFirst({
    where: { stripeSubscriptionId: subscription.id }
  });
  if (!org) {
    return null;
  }
  await prisma.organization.update({
    where: { id: org.id },
    data: {
      planTier: "FREE",
      seatLimit: planCatalog.FREE.seatLimit,
      stripeSubscriptionId: null,
      status: "SUSPENDED"
    }
  });

  await prisma.subscription.updateMany({
    where: { organizationId: org.id },
    data: { status: "canceled" }
  });
  return org.id;
};
