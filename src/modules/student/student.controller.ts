import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { applyStudentUpdate, getStudentProfile } from "./student.service.js";

const MAX_NOTE_LENGTH = 300;

export const updateStudentProfile = catchAsync(
  async (req: Request, res: Response) => {
    const rawId = req.params.id;
    const studentId = Array.isArray(rawId) ? rawId[0]?.trim() : rawId?.trim();

    if (!studentId) {
      return sendResponse(res, {
        success: false,
        statusCode: 400,
        message: "Student ID is required",
        data: null,
      });
    }

    const { note } = req.body ?? {};
    if (typeof note !== "string" || !note.trim()) {
      return sendResponse(res, {
        success: false,
        statusCode: 400,
        message: "A non-empty 'note' string is required",
        data: null,
      });
    }

    if (note.trim().length > MAX_NOTE_LENGTH) {
      return sendResponse(res, {
        success: false,
        statusCode: 400,
        message: `Note is too long (max ${MAX_NOTE_LENGTH} characters)`,
        data: null,
      });
    }

    const result = await applyStudentUpdate(studentId, note.trim());

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Student profile updated successfully",
      data: result,
    });
  },
);

export const fetchStudentProfile = catchAsync(
  async (req: Request, res: Response) => {
    const rawId = req.params.id;
    const studentId = Array.isArray(rawId) ? rawId[0]?.trim() : rawId?.trim();

    if (!studentId) {
      return sendResponse(res, {
        success: false,
        statusCode: 400,
        message: "Student ID is required",
        data: null,
      });
    }

    const result = await getStudentProfile(studentId);
    if (!result) {
      return sendResponse(res, {
        success: false,
        statusCode: 404,
        message: `No profile found for student '${studentId}'`,
        data: null,
      });
    }

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Student profile fetched successfully",
      data: result,
    });
  },
);
