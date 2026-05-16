import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: process.env.PORT,
  META_ACCESS_TOKEN: process.env.META_ACCESS_TOKEN,
  META_PHONE_NUMBER_ID: process.env.META_PHONE_NUMBER_ID,
  META_API_VERSION: process.env.META_API_VERSION,
  FRONTEND_URL: process.env.FRONTEND_URL,
};