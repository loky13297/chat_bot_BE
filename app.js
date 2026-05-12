import express from "express";
import uploadRoutes from "./src/routes/uploadRoutes.js";
import chatRoutes from "./src/routes/chatRoutes.js";

const app = express();

app.use(express.json());
app.use("/", uploadRoutes);
app.use("/", chatRoutes);

export default app;