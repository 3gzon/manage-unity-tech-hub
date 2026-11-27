import type {
  ArchivedStudentListQuery,
  ArchivedStudentListResponse,
  CreateStudentRequest,
  ImportStudentsRequest,
  ImportStudentsResponse,
  StudentFilterOptionsResponse,
  StudentListQuery,
  StudentListResponse,
  StudentProfileResponse,
  UpdateStudentRequest,
} from '@unity/types';
import { api } from '@/lib/api-client';

export function fetchStudentFilterOptions() {
  return api.get<StudentFilterOptionsResponse>('students/filter-options');
}

export function fetchStudents(query: StudentListQuery = {}) {
  return api.get<StudentListResponse>('students', { params: query });
}

export function fetchStudent(id: string) {
  return api.get<StudentProfileResponse>(`students/${id}`);
}

export function createStudent(data: CreateStudentRequest) {
  return api.post<StudentProfileResponse>('students', data);
}

export function importStudents(data: ImportStudentsRequest) {
  return api.post<ImportStudentsResponse>('students/import', data);
}

export function updateStudent(id: string, data: UpdateStudentRequest) {
  return api.patch<StudentProfileResponse>(`students/${id}`, data);
}

export function archiveStudent(id: string) {
  return api.delete<void>(`students/${id}`);
}

export function addFamilyMember(studentId: string, memberId: string) {
  return api.post<StudentProfileResponse>(`students/${studentId}/family`, { studentId: memberId });
}

export function leaveFamily(studentId: string) {
  return api.delete<StudentProfileResponse>(`students/${studentId}/family`);
}

export function fetchArchivedStudents(query: ArchivedStudentListQuery = {}) {
  return api.get<ArchivedStudentListResponse>('students/archived', { params: query });
}

export function restoreStudent(id: string) {
  return api.post<StudentProfileResponse>(`students/archived/${id}/restore`, {});
}
