import { Router } from "express";

import authRoutes from "./authRoutes.js";
import disputeRoutes from "./disputeRoutes.js";
import fareRoutes from "./fareRoutes.js";
import permitRoutes from "./permitRoutes.js";
import queueRoutes from "./queueRoutes.js";
import routeRoutes from "./routeRoutes.js";
import userRoutes from "./userRoutes.js";
import vehicleRoutes from "./vehicleRoutes.js";
import dispatchRoutes from "./dispatchRoutes.js";
import terminalRoutes from "./terminalRoutes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/disputes", disputeRoutes);
router.use("/fares", fareRoutes);
router.use("/permits", permitRoutes);
router.use("/queues", queueRoutes);
router.use("/routes", routeRoutes);
router.use("/users", userRoutes);
router.use("/vehicles", vehicleRoutes);
router.use("/dispatches", dispatchRoutes);
router.use("/terminals", terminalRoutes);

export default router;
