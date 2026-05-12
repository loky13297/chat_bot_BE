import express from "express";
import cors from "cors";
import uploadRoutes from "./routes/uploadRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/", uploadRoutes);
app.use("/", chatRoutes);

export default app;