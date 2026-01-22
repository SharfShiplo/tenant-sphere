import crypto from "node:crypto";
import { prisma } from "../../db/prisma.js";
import { encryptText, decryptText, signPayload } from "../../libs/crypto.js";
import { webhookQueue } from "../../libs/queue.js";
import { ApiError } from "../../utils/errors.js";

export const listWebhookEndpoints = async (organizationId: string) => {
  return prisma.webhookEndpoint.findMany({ where: { organizationId } });
};

export const createWebhookEndpoint = async (organizationId: string, input: { url: string; events: string[] }) => {
  const secret = cryptoRandom();
  const secretEnc = encryptText(secret);

  const endpoint = await prisma.webhookEndpoint.create({
    data: {
      organizationId,
      url: input.url,
      events: input.events,
      secretEnc
    }
  });

  return { endpoint, secret };
};

export const enqueueWebhookEvent = async (
  organizationId: string,
  eventType: string,
  payload: Record<string, unknown>
) => {
  const endpoints = await prisma.webhookEndpoint.findMany({
    where: { organizationId, enabled: true, events: { has: eventType } }
  });

  for (const endpoint of endpoints) {
    const delivery = await prisma.webhookDelivery.create({
      data: {
        endpointId: endpoint.id,
        eventType,
        payload
      }
    });
    await webhookQueue.add("deliver", { deliveryId: delivery.id });
  }
};

export const deliverWebhook = async (deliveryId: string) => {
  const delivery = await prisma.webhookDelivery.findUnique({
    where: { id: deliveryId },
    include: { endpoint: true }
  });
  if (!delivery) {
    throw new ApiError(404, "Delivery not found");
  }

  const secret = decryptText(delivery.endpoint.secretEnc);
  const payload = JSON.stringify(delivery.payload);
  const signature = signPayload(payload, secret);

  const response = await fetch(delivery.endpoint.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Signature": signature,
      "X-Event-Type": delivery.eventType
    },
    body: payload
  });

  if (!response.ok) {
    await prisma.webhookDelivery.update({
      where: { id: delivery.id },
      data: {
        status: "FAILED",
        attempts: { increment: 1 },
        lastError: `Status ${response.status}`,
        nextAttemptAt: new Date(Date.now() + 1000 * 60 * 5)
      }
    });
    throw new ApiError(502, "Webhook delivery failed");
  }

  await prisma.webhookDelivery.update({
    where: { id: delivery.id },
    data: {
      status: "DELIVERED",
      attempts: { increment: 1 }
    }
  });
};

const cryptoRandom = () => crypto.randomBytes(24).toString("hex");
