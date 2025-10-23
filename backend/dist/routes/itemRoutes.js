import { Router } from "express";
import * as itemController from "../controllers/itemController.js";
const router = Router();
router.get("/Items", itemController.getAllItems);
router.get("/Categories", itemController.getAllCategories);
router.get("/Locations", itemController.getAllLocations);
router.post("/Items", itemController.createItem);
router.put("/Items/:ItemID", itemController.updateItem);
export default router;
//# sourceMappingURL=itemRoutes.js.map