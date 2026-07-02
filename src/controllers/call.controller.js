import { createWhatsAppCall } from "../services/meta.service.js";
import {
  addTranscriptChunk,
  clearTranscript,
  getTranscript,
} from "../services/transcript.service.js";

export const initiateCall = async (req, res, next) => {
  try {
    const { to, sdp, biz_opaque_callback_data } = req.body;

    const payload = {
      messaging_product: "whatsapp",
      to: to,
      action: "connect",
      session: {
        sdp: sdp,
        sdp_type: "offer",
      },
      biz_opaque_callback_data: biz_opaque_callback_data || "session_001",
    };

    const response = await createWhatsAppCall(payload);
    return res.status(200).json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
};

export const answerCall = async (req, res, next) => {
  try {
    const { call_id, sdp } = req.body;

    const payload = {
      messaging_product: "whatsapp",
      call_id: call_id,
      action: "accept",
      session: {
        sdp: sdp,
        sdp_type: "answer",
      },
    };

    const response = await createWhatsAppCall(payload);
    return res.status(200).json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
};

export const terminateCall = async (req, res, next) => {
  try {
    const { call_id } = req.body;

    const payload = {
      messaging_product: "whatsapp",
      call_id: call_id,
      action: "terminate",
    };

    const response = await createWhatsAppCall(payload);
    return res.status(200).json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
};

export const addTranscript = async (req, res, next) => {
  try {
    const chunk = addTranscriptChunk(req.body);
    const roomId = chunk.session_id || chunk.call_id;

    if (global.io && roomId) {
      global.io.to(roomId).emit("transcript_chunk", chunk);
    }

    return res.status(201).json({ success: true, data: chunk });
  } catch (error) {
    next(error);
  }
};

export const listTranscript = async (req, res, next) => {
  try {
    const { call_id, session_id } = req.query;
    const transcript = getTranscript({ call_id, session_id });

    return res.status(200).json({ success: true, data: transcript });
  } catch (error) {
    next(error);
  }
};

export const deleteTranscript = async (req, res, next) => {
  try {
    const { call_id, session_id } = req.body;
    const deleted = clearTranscript({ call_id, session_id });

    return res.status(200).json({ success: true, deleted });
  } catch (error) {
    next(error);
  }
};

export const receiveWebhook = async (req, res) => {
  const body = req.body;

  if (global.io) {
    global.io.emit("raw_webhook", body);
  }

  try {
    console.log("\n==========================================");
    console.log("[META RAW WEBHOOK RECEIVED]:");
    console.log(JSON.stringify(body, null, 2));
    console.log("==========================================\n");

    const change = body.entry?.[0]?.changes?.[0];
    const value = change?.value;

    if (!value) return res.sendStatus(200);

    if (value.calls?.length) {
      const call = value.calls[0];
      const sessionId = call.biz_opaque_callback_data;

      if (call.event === "connect" && call.session?.sdp) {
        if (call.direction === "USER_INITIATED") {
          console.log("[INCOMING CALL] User is calling the business.");
          global.io.to("session_001").emit("incoming_call", {
            call_id: call.id,
            from: call.from,
            type: call.session.sdp_type,
            sdp: call.session.sdp,
          });
        } else {
          console.log(
            "[OUTBOUND CALL] Meta answered. Emitting SDP to Frontend.",
          );
          global.io.to(sessionId).emit("call_answer", {
            type: call.session.sdp_type,
            sdp: call.session.sdp,
          });
        }
      }

      if (call.event === "terminate") {
        if (call.errors && call.errors.length > 0) {
          console.log(`[CALL EVENT] Call Failed: ${call.errors[0].title}`);
        } else {
          console.log("[CALL EVENT] Call Ended Normally.");
        }
        // if (global.io) global.io.to(sessionId).emit("call_terminated", call);
        if (global.io) {
          global.io.to(sessionId).emit("call_terminated", call);
          global.io.to(sessionId).emit("transcript_completed", {
            call_id: call.id,
            session_id: sessionId,
            transcript: getTranscript({
              call_id: call.id,
              session_id: sessionId,
            }),
          });
        }
      }
    }

    if (value.statuses?.length && value.statuses[0].type === "call") {
      const status = value.statuses[0];
      console.log(`[CALL STATUS] -> ${status.status}`);
      if (global.io)
        global.io
          .to(status.biz_opaque_callback_data)
          .emit("call_status", status.status);
    }

    if (value.messages?.length) {
      const message = value.messages[0];
      const senderPhone = message.from;

      if (message.type === "text") {
        console.log(
          `[NEW TEXT MESSAGE] From ${senderPhone}: "${message.text.body}"`,
        );
      } else {
        console.log(
          `📎 [NEW MEDIA MESSAGE] From ${senderPhone}: Type -> ${message.type}`,
        );
      }
    }

    if (value.statuses?.length && value.statuses[0].type !== "call") {
      const msgStatus = value.statuses[0];
      console.log(
        `[MESSAGE RECEIPT] Message ID ${msgStatus.id} is now: ${msgStatus.status}`,
      );
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error("[WEBHOOK ERROR]:", error);
    return res.sendStatus(500);
  }
};
