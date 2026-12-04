// Format a date for display
export const fmt = (d?: string | null) =>
  d
    ? new Date(d).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

// display labels for the quiz enums, shared by the details screen and editor
export const QUIZ_TYPES = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};

export const GROUPS = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};

export const SHOW_ANSWERS = {
  NEVER: "Never",
  IMMEDIATELY: "Immediately",
  AFTER_LAST_ATTEMPT: "After Last Attempt",
  AFTER_DUE_DATE: "After Due Date",
};

export const QUESTION_TYPES = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};
