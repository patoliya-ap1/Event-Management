import { Router } from "express";
import * as contactController from "./contact.controller";

const router = Router();

router.post("/", contactController.sendContactMessage);

export default router;
