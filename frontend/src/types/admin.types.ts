export interface GetTutioCentersData {
  page: number;
  limit: number;
  status?: string;
  search?: string;
}

export interface TuitionCenter {
  center_id: number;
  center_name: string;
  email: string;
  phone: string;
  address: string;
  user_id: string | null;
  password: string | null;
  registration_status: "approved" | "pending" | "rejected";
  created_by: "admin" | "self";
  created_by_admin_id: number | null;
  approved_by_admin_id: number | null;
  approved_at: string | null; // ISO date string
  rejection_reason: string | null;
  description: string | null;
  contact_person: string | null;
  created_at: string; // ISO date string
  updated_at: string; // ISO date string
  student_count: number;
}

export interface Pagination {
  current_page: number;
  total_pages: number;
  total_records: number;
  per_page: number;
}

export interface TuitionCentersData {
  centers: TuitionCenter[];
  pagination: Pagination;
}

export interface TuitionCentersResponse {
  success: boolean;
  message: string;
  data: TuitionCentersData;
}

export interface TutionCenterFilters {
  status: string
}

export interface CreateCenterPayload {
  center_name: string;
  email: string;
  phone: string;
  address: string;
  contact_person: string;
  description: string;
  user_id: string;
  password: string;
}

export interface CreateTuitionCenterResponse {
  success: boolean;
  message: string;
  data: {
    center_id: number;
    center_name: string;
    email: string;
    user_id: string;
    password: string;
    registration_status: "approved" | "pending" | "rejected";
    created_by: "admin" | string;
  };
}

export interface ApiErrorResponse {
  success: boolean;
  message: string;
  errors?: {
    field: string;
    message: string;
  }[];
}

export interface GetTuitionCenterResponse {
  success: boolean;
  message: string;
  data: TuitionCenter;
}

export interface ApproveTutionCenter {
  user_id: string
  password: string
}

export interface RejectTutionCenter {
  rejection_reason: string
}

export interface EditTutionCenter {
  center_name: string
  phone: string
  address: string
  contact_person: string | null
  description: string | null
}

// API Response Types
export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
}

// Tuition Center Types
export interface TutionCenterData {
    center_id: string;
    center_name: string;
    email: string;
    phone: string;
    contact_person: string;
    address: string;
    description?: string;
    registration_status: "pending" | "approved" | "rejected";
    student_count: number;
    user_id?: string;
    rejection_reason?: string;
}

// Generate User ID Response
export interface GenerateUserIdData {
    user_id: string;
}

export interface GenerateUserIdResponse extends ApiResponse {
    data: GenerateUserIdData;
}

// Generate Password Response
export interface GeneratePasswordData {
    password: string;
}

export interface GeneratePasswordResponse extends ApiResponse {
    data: GeneratePasswordData;
}

// Approve Tuition Center
export interface ApproveTutionCenter {
    user_id: string;
    password: string;
}

export interface ApproveTutionCenterData {
    center_id: string;
    registration_status: "approved";
}

export interface ApproveTutionCenterResponse extends ApiResponse {
    data: ApproveTutionCenterData;
}

// Reject Tuition Center
export interface RejectTutionCenter {
    rejection_reason: string;
}

export interface RejectTutionCenterData {
    center_id: string;
    registration_status: "rejected";
    rejection_reason: string;
}

export interface RejectTutionCenterResponse extends ApiResponse {
    data: RejectTutionCenterData;
}

export interface EditTutionCenterData {
    center_id: string;
}

export interface EditTutionCenterResponse extends ApiResponse {
    data: EditTutionCenterData;
}

// Delete Tuition Center
export interface DeleteTutionCenterResponse extends ApiResponse {
    data?: undefined;
}