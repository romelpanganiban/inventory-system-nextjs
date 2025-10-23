import { Router } from "express";
import * as staffController from "../controllers/staffController.js";
const router = Router();
router.get("/items/by-code/:code", staffController.fetchItemByCode);
export default router;
//# sourceMappingURL=staffRoutes.js.map