import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export interface ResumeCreatePayload {
  user_id: number;
  title?: string;
  resume_text: string;
}

export interface ResumeAnalysis {
  core_skills: string[];
  secondary_skills: string[];
  projects: { title: string; description: string }[];
  job_categories: string[];
  career_level: string;
  strengths: string[];
  weaknesses: string[];
  unclear_points: string[];
}

export interface Resume {
  id: number;
  user_id: number;
  title: string | null;
  original_text: string | null;
  parsed_summary: ResumeAnalysis | null;
  created_at: string;
}

export const resumeApi = {
  create: async (payload: ResumeCreatePayload) => {
    const { data } = await api.post("/resumes", payload);
    return data as { resume_id: number; message: string };
  },

  analyze: async (resumeId: number) => {
    const { data } = await api.post(`/resumes/${resumeId}/analyze`);
    return data as { resume_id: number; analysis: ResumeAnalysis };
  },

  get: async (resumeId: number) => {
    const { data } = await api.get(`/resumes/${resumeId}`);
    return data as Resume;
  },

  listByUser: async (userId: number) => {
    const { data } = await api.get(`/resumes/user/${userId}`);
    return data as Resume[];
  },

  uploadFile: async (userId: number, file: File, title?: string) => {
    const form = new FormData();
    form.append("user_id", String(userId));
    form.append("file", file);
    if (title) form.append("title", title);
    const { data } = await api.post("/resumes/upload", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data as { resume_id: number; message: string };
  },

  delete: async (resumeId: number) => {
    const { data } = await api.delete(`/resumes/${resumeId}`);
    return data as { message: string };
  },
};
