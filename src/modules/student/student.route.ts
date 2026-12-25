import { Router } from "express";
import {
  fetchStudentProfile,
  updateStudentProfile,
} from "./student.controller.js";

const router = Router();

router.post("/students/:id/updates", updateStudentProfile);
router.get("/students/:id/profile", fetchStudentProfile);

export const studentRoutes = router;
