// src/lib/api/reminder.ts

import { AxiosError } from "axios";
import api from "./axiosInstance";

/* ------------------------------- types ------------------------------- */

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paged<T> {
  status: "success";
  pagination: Pagination;
  data: T[];
}

export interface PageParams {
  page?: number;
  limit?: number;
}

export type ReminderChannel = "push" | "sms" | "email";
export type ReminderSourceType = "treatment" | "vaccination" | "appointment";

export interface OwnerReminder {
  _id: string;
  petId: string;
  clinicId: string;
  title: string;
  message: string | null;
  dueDate: string; // ISO
  channels: ReminderChannel[];
  sourceType: ReminderSourceType;
  sourceId: string;
  status: string; // 'pending' | 'sent' | ... (depends on your dispatcher)
  petName: string | null;
  clinicName: string | null;
}

export interface OwnerReminderParams extends PageParams {
  type?: ReminderSourceType;
  status?: "pending" | "sent" | "all";
  petId?: string;
}

export type TreatmentStatus = "active" | "upcoming" | "overdue" | "completed";

export interface OwnerTreatment {
  _id: string;
  petId: string;
  clinicId: string;
  visitId: string | null;
  type: string;
  name: string;
  dosage: string | null;
  minDoseMg: number | null;
  maxDoseMg: number | null;
  unit: string | null;
  frequency: string | null;
  administeredAt: string;
  nextDueAt: string | null;
  status: TreatmentStatus;
  clinicName: string | null;
  createdAt: string;
  updatedAt: string;
}

export type DueStatus = "none" | "upcoming" | "overdue";

export interface OwnerVaccination {
  _id: string;
  petId: string;
  clinicId: string;
  vaccineId: string;
  vaccineName: string;
  administeredAt: string;
  nextDueDate: string | null;
  batchNumber: string | null;
  visitId: string | null;
  dueStatus: DueStatus;
  clinicName: string | null;
  createdAt: string;
  updatedAt: string;
}

/* ------------------------------ helpers ------------------------------ */

async function get<T>(url: string, params?: object): Promise<T> {
  try {
    const response = await api.get<T>(url, { params });
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      console.error(`GET ${url} failed:`, error.response?.data ?? error.message);
    }
    throw error;
  }
}

/* ------------------------------ requests ------------------------------ */

// GET /owner/reminders
export const getMyReminders = (params: OwnerReminderParams = {}) =>
  get<Paged<OwnerReminder>>("/owner/reminders", params);

// GET /owner/pets/:petId/treatments
export const getMyPetTreatments = (petId: string, params: PageParams = {}) =>
  get<Paged<OwnerTreatment>>(`/owner/pets/${petId}/treatments`, params);

// GET /owner/pets/:petId/vaccinations
export const getMyPetVaccinations = (petId: string, params: PageParams = {}) =>
  get<Paged<OwnerVaccination>>(`/owner/pets/${petId}/vaccinations`, params);