import { httpClient } from '../../lib/httpClient';

export const dashboardApi = {
  getSummary: (options) => httpClient.get('/dashboard/summary', options),
};
