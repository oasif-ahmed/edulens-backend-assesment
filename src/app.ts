import express, { Application, Request, Response } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import config from "./config/index.js";
import { studentRoutes } from "./modules/student/student.route.js";

const app: Application = express();

// middlewares
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:4000",
      config.app_url,
    ].filter((origin): origin is string => Boolean(origin)),
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// default route
app.get("/", (req: Request, res: Response) => {
  res.send("App is working");
});

app.use("/", studentRoutes);

export default app;
