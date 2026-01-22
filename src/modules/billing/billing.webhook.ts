import type { Request, Response } from "express";
import { stripe } from "../../config/stripe.js";
import { envConfig } from "../../config/env.js";
import { handleSubscriptionDeleted, handleSubscriptionUpdated } from "./billing.service.js";
import { logAuditEvent } from "../audits/audits.service.js";
import { prisma } from "../../db/prisma.js";

export const webhookHandler = async (req: Request, res: Response) => {
  const signature = req.headers["stripe-signature"];
  if (!signature || typeof signature !== "string") {
    return res.status(400).send("Missing signature");
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, envConfig.stripeWebhookSecret);
  } catch (err) {
    return res.status(400).send("Invalid signature");
  }

  switch (event.type) {
    case "invoice.paid": {
      const invoice = event.data.object as any;
      const customerId = invoice?.customer as string | undefined;
      if (customerId) {
        const org = await prisma.organization.findFirst({
          where: { stripeCustomerId: customerId }
        });
        if (org) {
          await logAuditEvent({
            organizationId: org.id,
            action: "billing.invoice_paid",
            resourceType: "invoice",
            resourceId: invoice.id,
            metadata: { amountPaid: invoice.amount_paid }
          });
        }
      }
      break;
    }
    case "customer.subscription.updated":
      {
        const orgId = await handleSubscriptionUpdated(event.data.object as any);
        if (orgId) {
          await logAuditEvent({
            organizationId: orgId,
            action: "billing.subscription_updated",
            resourceType: "subscription",
            resourceId: (event.data.object as any).id
          });
        }
        break;
      }
    case "customer.subscription.deleted":
      {
        const orgId = await handleSubscriptionDeleted(event.data.object as any);
        if (orgId) {
          await logAuditEvent({
            organizationId: orgId,
            action: "billing.subscription_deleted",
            resourceType: "subscription",
            resourceId: (event.data.object as any).id
          });
        }
        break;
      }
    default:
      break;
  }

  res.json({ received: true });
};
