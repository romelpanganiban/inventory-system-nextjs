import { Router } from "express";
import * as movement from "../controllers/movementController.js";
const router = Router();
router.get("/Movements", movement.getAllMovements);
router.post("/Movements", movement.createMovement);
router.put("/Movements/:MovementsID", movement.updateMovement);
export default router;
//# sourceMappingURL=movementRoutes.js.map