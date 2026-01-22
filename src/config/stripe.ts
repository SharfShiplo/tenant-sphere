import Stripe from "stripe";
import { envConfig } from "./env.js";

export const stripe = new Stripe(envConfig.stripeSecretKey, {
  apiVersion: "2024-06-20"
});
