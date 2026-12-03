import { httpClient } from '../../lib/httpClient';

const RESOURCE = '/students';

export const STUDENT_STATUSES = ['Active', 'Suspended', 'Graduated'];
export const MAX_SEMESTER = 8;

export const studentApi = {
  /** @param {{ search?: string, departmentId?: string, status?: string, page: number, pageSize: number }} query */
  search: (query, options) => httpClient.get(RESOURCE, { ...options, query }),
  create: (student) => httpClient.post(RESOURCE, student),
  update: (id, student) => httpClient.put(`${RESOURCE}/${id}`, student),
  remove: (id) => httpClient.delete(`${RESOURCE}/${id}`),

  // Business actions are separate endpoints, not "edit the status field".
  promote: (id) => httpClient.post(`${RESOURCE}/${id}/promote`),
  suspend: (id) => httpClient.post(`${RESOURCE}/${id}/suspend`),
  reactivate: (id) => httpClient.post(`${RESOURCE}/${id}/reactivate`),
  graduate: (id) => httpClient.post(`${RESOURCE}/${id}/graduate`),
};
