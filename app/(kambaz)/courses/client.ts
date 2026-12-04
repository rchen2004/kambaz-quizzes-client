import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const USERS_API = `${HTTP_SERVER}/api/users`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;
const PEOPLE_API = `${HTTP_SERVER}/api/people`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const fetchAllCourses = async () => {
  const { data } = await axios.get(COURSES_API);
  return data;
};

export const findCourseById = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}`);
  return data;
};

export const findMyCourses = async () => {
  const { data } = await axiosWithCredentials.get(`${USERS_API}/current/courses`);
  return data;
};

export const createCourse = async (course: unknown) => {
  const { data } = await axiosWithCredentials.post(COURSES_API, course);
  return data;
};

export const deleteCourse = async (courseId: string) => {
  const { data } = await axios.delete(`${COURSES_API}/${courseId}`);
  return data;
};

export const updateCourse = async (course: { _id: string }) => {
  const { data } = await axios.put(`${COURSES_API}/${course._id}`, course);
  return data;
};

export const findModulesForCourse = async (courseId: string) => {
  const response = await axios.get(`${COURSES_API}/${courseId}/modules`);
  return response.data;
};

export const createModuleForCourse = async (courseId: string, module: unknown) => {
  const response = await axios.post(`${COURSES_API}/${courseId}/modules`, module);
  return response.data;
};

export const updateModule = async (module: { _id: string }) => {
  const { data } = await axios.put(`${MODULES_API}/${module._id}`, module);
  return data;
};

export const deleteModule = async (moduleId: string) => {
  const { data } = await axios.delete(`${MODULES_API}/${moduleId}`);
  return data;
};

export const findAssignmentsForCourse = async (courseId: string) => {
  const response = await axios.get(`${COURSES_API}/${courseId}/assignments`);
  return response.data;
}

export const createAssignmentForCourse = async (courseId: string, assignment: unknown) => {
  const response = await axios.post(`${COURSES_API}/${courseId}/assignments`, assignment);
  return response.data;
}

export const updateAssignment = async (assignment: { _id: string }) => {
  const { data } = await axios.put(`${ASSIGNMENTS_API}/${assignment._id}`, assignment);
  return data;
}

export const deleteAssignment = async (assignmentId: string) => {
  const { data } = await axios.delete(`${ASSIGNMENTS_API}/${assignmentId}`);
  return data;
}

// people calls use credentials so the server can check the signed-in user's role
export const findPeopleForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/people`);
  return data;
};

export const createPersonInCourse = async (courseId: string, person: unknown) => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/people`, person);
  return data;
};

export const updatePerson = async (person: { _id: string }) => {
  const { data } = await axiosWithCredentials.put(`${PEOPLE_API}/${person._id}`, person);
  return data;
};

export const deletePerson = async (personId: string) => {
  const { data } = await axiosWithCredentials.delete(`${PEOPLE_API}/${personId}`);
  return data;
};

export const enrollIntoCourse = async (userId: string, courseId: string) => {
  const { data } = await axiosWithCredentials.post(`${USERS_API}/${userId}/courses/${courseId}`);
  return data;
};

export const unenrollFromCourse = async (userId: string, courseId: string) => {
  const { data } = await axiosWithCredentials.delete(`${USERS_API}/${userId}/courses/${courseId}`);
  return data;
};

export type Choice = {
  _id: string;
  text: string;
  correct?: boolean; // only sent to faculty
};

export type Question = {
  _id: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
  title: string;
  points: number;
  question: string; // HTML
  choices: Choice[];
  correctAnswer?: boolean;
  possibleAnswers?: string[];
};

// What a student submits for one question: a choice _id, true/false, or text
export type AnswerValue = string | boolean;

export type GradedAnswer = {
  question: string; // question _id
  answer: AnswerValue | null;
  correct: boolean;
  pointsEarned: number;
  // Present only when answersRevealed is true
  correctAnswer?: string | boolean | string[] | null;
};

export type Attempt = {
  _id: string;
  quiz: string;
  course: string;
  user: string;
  attemptNumber: number;
  answers: GradedAnswer[];
  score: number;
  totalPoints: number;
  submittedAt: string;
  answersRevealed: boolean;
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  points: number;
  published: boolean;
  questions: Question[];
  description: string;
  quizType: "GRADED_QUIZ" | "PRACTICE_QUIZ" | "GRADED_SURVEY" | "UNGRADED_SURVEY";
  assignmentGroup: "QUIZZES" | "EXAMS" | "ASSIGNMENTS" | "PROJECT";
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: "NEVER" | "IMMEDIATELY" | "AFTER_LAST_ATTEMPT" | "AFTER_DUE_DATE";
  accessCode?: string;
  requiresAccessCode?: boolean;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  availableDate?: string | null;
  untilDate?: string | null;
  dueDate?: string | null;
};

export const findQuizById = async (quizId: string): Promise<Quiz> => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data;
};

export const findQuizzesForCourse = async (courseId: string): Promise<Quiz[]> => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};

export const createQuizForCourse = async (courseId: string, quiz: Partial<Quiz> = {}): Promise<Quiz> => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
  return data;
};

export const updateQuiz = async (quiz: Partial<Quiz> & { _id: string }): Promise<Quiz> => {
  const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};

export const deleteQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};

// Rejects with a 403 and { message: "Incorrect access code" } when the code is wrong
export const checkAccessCode = async (quizId: string, accessCode: string) => {
  await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/access-code`, { accessCode });
};

export type SubmittedAnswer = { question: string; answer: AnswerValue };

// Rejects with a 403 and { message } when the quiz is closed, the access code
// is wrong, or no attempts are left
export const submitAttempt = async (
  quizId: string,
  answers: SubmittedAnswer[],
  accessCode?: string
): Promise<Attempt> => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
    answers,
    accessCode,
  });
  return data;
};

// Faculty only preview
export const previewAttempt = async (
  quizId: string,
  answers: SubmittedAnswer[]
): Promise<Pick<Attempt, "answers" | "score" | "totalPoints">> => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data;
};

// The signed-in user's latest attempt, or null if they haven't taken the quiz
export const findMyLatestAttempt = async (quizId: string): Promise<Attempt | null> => {
  try {
    const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts/latest`);
    return data;
  } catch (e) {
    if (axios.isAxiosError(e) && e.response?.status === 404) return null;
    throw e;
  }
};

// The signed-in user's latest attempt at each quiz in a course
export const findMyLatestAttemptsForCourse = async (courseId: string): Promise<Attempt[]> => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quiz-attempts/latest`);
  return data;
};

// The server's { message } from a failed request, if it sent one
export const errorMessage = (e: unknown, fallback = "Something went wrong.") =>
  (axios.isAxiosError(e) && e.response?.data?.message) || fallback;
