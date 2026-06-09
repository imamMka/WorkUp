export interface Task {
  id: string;
  title: string;
  userId: string;
  status: "On Progress" | "Done!";
  date: string; // YYYY-MM-DD format
  remindMeWA: boolean;
  phoneNumber: string;
  reminderTime: string; // HH:MM format
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  createdAt: string;
}
