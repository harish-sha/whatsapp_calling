import axios from "axios";
import { env } from "../config/env.js";

const BASE_URL = `https://graph.facebook.com/${env.META_API_VERSION}`;

export const createWhatsAppCall = async (payload) => {
  try {
    const response = await axios.post(
      `${BASE_URL}/${env.META_PHONE_NUMBER_ID}/calls`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${env.META_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.log(
      "META API ERROR:",
      error.response?.data || error.message
    );

    throw error.response?.data || error;
  }
};