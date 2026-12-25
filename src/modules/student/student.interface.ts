export type ProfileCategory = "skills" | "interests" | "experiences" | "goals";

export interface ProfileFields {
  skills: string[];
  interests: string[];
  experiences: string[];
  goals: string[];
}

export interface ExtractedNoteUpdates {
  add: ProfileFields;
  remove: ProfileFields;
}

export interface ProfileChanges {
  added: ProfileFields;
  removed: ProfileFields;
}

export interface StudentProfile extends ProfileFields {
  studentId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProfileUpdateLog {
  studentId: string;
  rawNote: string;
  changes: ProfileChanges;
  createdAt: Date;
}
