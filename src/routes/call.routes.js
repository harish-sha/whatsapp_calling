import express from "express";
import {
  addTranscript,
  answerCall,
  deleteTranscript,
  initiateCall,
  listTranscript,
  receiveWebhook,
  terminateCall,
} from "../controllers/call.controller.js";

const router = express.Router();

router.post("/initiate", initiateCall);

router.post("/webhook", receiveWebhook);

router.post("/answer", answerCall);
router.post("/terminate", terminateCall);
router.post("/transcript", addTranscript);
router.get("/transcript", listTranscript);
router.delete("/transcript", deleteTranscript);

export default router;
