import express from "express";
import {
  answerCall,
  initiateCall,
  receiveWebhook,
  terminateCall,
} from "../controllers/call.controller.js";

const router = express.Router();

router.post("/initiate", initiateCall);

router.post("/webhook", receiveWebhook);

router.post("/answer", answerCall);
router.post("/terminate", terminateCall);

export default router;