import express from "express";
import cors from "cors";
import userRoutes from "./routes/userRoutes.js";
import itemRoutes from "./routes/itemRoutes.js";
import movementRoutes from "./routes/movementRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", userRoutes);
app.use("/api", itemRoutes);
app.use("/api", movementRoutes);
app.use("/api", staffRoutes);
console.log("Registering /api routes");
export default app;
//# sourceMappingURL=app.js.map