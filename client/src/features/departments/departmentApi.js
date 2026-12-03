import { httpClient } from '../../lib/httpClient';

const RESOURCE = '/departments';

export const departmentApi = {
  list: (options) => httpClient.get(RESOURCE, options),
  create: (department) => httpClient.post(RESOURCE, department),
  update: (id, department) => httpClient.put(`${RESOURCE}/${id}`, department),
  remove: (id) => httpClient.delete(`${RESOURCE}/${id}`),
};
