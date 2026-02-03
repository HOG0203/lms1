"use server";

// This file is currently unused as we moved logic to client-side
// to avoid requiring SUPABASE_SERVICE_ROLE_KEY which is missing in the user's environment.
// If you add the service role key later, you can restore the server action logic.

export async function getInstructorStudents(instructorId: string) {
  return [];
}