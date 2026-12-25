import config from "../../config/index.js";
import { getDB } from "../../config/db.js";
import {
  ExtractedNoteUpdates,
  ProfileCategory,
  ProfileChanges,
  ProfileFields,
  ProfileUpdateLog,
  StudentProfile,
} from "./student.interface.js";

const CATEGORIES: ProfileCategory[] = [
  "skills",
  "interests",
  "experiences",
  "goals",
];

// Returns an empty profile structure with all 4 categories
function emptyFields(): ProfileFields {
  return { skills: [], interests: [], experiences: [], goals: [] };
}

// Cleans an array: keeps only non-empty strings and removes case-insensitive duplicates
function cleanList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const unique = new Map<string, string>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    const text = item.trim();
    if (text && !unique.has(text.toLowerCase())) {
      unique.set(text.toLowerCase(), text);
    }
  }
  return Array.from(unique.values());
}

// Ensures the extracted JSON always has valid arrays for all add/remove categories
function sanitizeUpdates(raw: any): ExtractedNoteUpdates {
  return {
    add: {
      skills: cleanList(raw?.add?.skills),
      interests: cleanList(raw?.add?.interests),
      experiences: cleanList(raw?.add?.experiences),
      goals: cleanList(raw?.add?.goals),
    },
    remove: {
      skills: cleanList(raw?.remove?.skills),
      interests: cleanList(raw?.remove?.interests),
      experiences: cleanList(raw?.remove?.experiences),
      goals: cleanList(raw?.remove?.goals),
    },
  };
}

// Rule-based fallback extractor when Gemini API is unavailable or returns invalid JSON
function extractWithRules(note: string): ExtractedNoteUpdates {
  const result: ExtractedNoteUpdates = {
    add: emptyFields(),
    remove: emptyFields(),
  };

  const skills = [
    "typescript",
    "javascript",
    "python",
    "node.js",
    "express",
    "mongodb",
    "react",
    "sql",
    "devops",
    "docker",
  ];

  // Handle "by replacing X" or "instead of X"
  let workingNote = note;
  const replaceMatch = workingNote.match(
    /\b(?:by\s+replacing|replacing|instead\s+of)\s+(?:to\s+get\s+|getting\s+)?(.+?)(?:[,.;]|$)/i,
  );
  if (replaceMatch?.[1]) {
    const oldGoal = replaceMatch[1].trim();
    if (oldGoal) result.remove.goals.push(oldGoal);
    workingNote = workingNote.replace(replaceMatch[0], "").trim();
  }

  const parts = workingNote.split(/[,.;]+|\band\b/i).map((p) => p.trim());

  for (const part of parts) {
    if (!part) continue;
    const lower = part.toLowerCase();

    if (lower.startsWith("dropped ") || lower.startsWith("quit ")) {
      const item = part.replace(/^(dropped|quit)\s+/i, "").trim();
      if (item) result.remove.interests.push(item);
      continue;
    }

    const goalMatch = part.match(
      /(?:my\s+goal\s+is\s+to\s+(?:be|become|get)\s+(?:a|an)?\s*|want\s+to\s+(?:be|become|get)\s+(?:a|an)?\s*|want\s+(?:a|an)?\s*)(.+)$/i,
    );
    if (goalMatch?.[1]) {
      result.add.goals.push(goalMatch[1].trim());
    } else if (
      lower.includes("want") ||
      lower.includes("goal") ||
      lower.includes("internship")
    ) {
      result.add.goals.push(part);
    }

    if (
      lower.includes("built") ||
      lower.includes("created") ||
      lower.includes("developed")
    ) {
      result.add.experiences.push(part);
    }

    for (const skill of skills) {
      if (lower.includes(skill)) result.add.skills.push(skill);
    }
  }

  return sanitizeUpdates(result);
}

// Step A: Calls OpenRouter to extract structured add/remove updates from the note (falls back to rules)
export async function extractNoteUpdates(
  note: string,
): Promise<ExtractedNoteUpdates> {
  if (!config.openrouter_api_key) {
    return extractWithRules(note);
  }

  const prompt = `Extract student profile updates from this note as JSON:
{
  "add": { "skills": [], "interests": [], "experiences": [], "goals": [] },
  "remove": { "skills": [], "interests": [], "experiences": [], "goals": [] }
}
Note: "${note.replace(/"/g, '\\"')}"`;

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.openrouter_api_key}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You extract student profile updates into strict JSON with 'add' and 'remove' objects.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      console.warn(`OpenRouter API error (${res.status}), using rule-based fallback`);
      return extractWithRules(note);
    }

    const data: any = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) return extractWithRules(note);

    return sanitizeUpdates(JSON.parse(text));
  } catch {
    return extractWithRules(note);
  }
}

// Merges one category: removes dropped items first, then adds new items without duplicates
function mergeCategory(
  existing: string[],
  toAdd: string[],
  toRemove: string[],
) {
  const removeSet = new Set(toRemove.map((i) => i.toLowerCase()));
  const kept: string[] = [];
  const removed: string[] = [];

  for (const item of existing) {
    if (removeSet.has(item.toLowerCase())) removed.push(item);
    else kept.push(item);
  }

  const seen = new Set(kept.map((i) => i.toLowerCase()));
  const added: string[] = [];

  for (const item of toAdd) {
    if (!seen.has(item.toLowerCase())) {
      seen.add(item.toLowerCase());
      kept.push(item);
      added.push(item);
    }
  }

  return { updated: kept, added, removed };
}

// Steps B–E: Fetches existing profile, merges changes, upserts profile, and logs the update
export async function applyStudentUpdate(studentId: string, note: string) {
  const db = getDB();
  const profilesCol = db.collection<StudentProfile>("student_profiles");
  const logsCol = db.collection<ProfileUpdateLog>("profile_update_logs");

  const extracted = await extractNoteUpdates(note);
  const existing = await profilesCol.findOne({ studentId });
  const now = new Date();

  const updatedFields = emptyFields();
  const changes: ProfileChanges = { added: emptyFields(), removed: emptyFields() };

  for (const cat of CATEGORIES) {
    const merged = mergeCategory(
      existing?.[cat] ?? [],
      extracted.add[cat],
      extracted.remove[cat],
    );
    updatedFields[cat] = merged.updated;
    changes.added[cat] = merged.added;
    changes.removed[cat] = merged.removed;
  }

  await profilesCol.updateOne(
    { studentId },
    {
      $set: { ...updatedFields, updatedAt: now },
      $setOnInsert: { studentId, createdAt: now },
    },
    { upsert: true },
  );

  await logsCol.insertOne({ studentId, rawNote: note, changes, createdAt: now });

  const profile = await profilesCol.findOne(
    { studentId },
    { projection: { _id: 0 } },
  );

  return { profile, changes };
}

// Fetches the student's current profile and recent update logs
export async function getStudentProfile(studentId: string) {
  const db = getDB();
  const profilesCol = db.collection<StudentProfile>("student_profiles");
  const logsCol = db.collection<ProfileUpdateLog>("profile_update_logs");

  const profile = await profilesCol.findOne(
    { studentId },
    { projection: { _id: 0 } },
  );

  if (!profile) {
    return null;
  }

  const recentChanges = await logsCol
    .find({ studentId }, { projection: { _id: 0 } })
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();

  return { profile, recentChanges };
}
