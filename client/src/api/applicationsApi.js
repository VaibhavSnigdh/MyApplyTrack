import axiosClient from './axiosClient';

export const getApplications = async ({ search = '', status = 'All' } = {}) => {
  const params = {};
  if (search.trim()) {
    params.search = search.trim();
  }
  if (status && status !== 'All') {
    params.status = status;
  }
  const { data } = await axiosClient.get('/applications', { params });
  return data;
};

export const getApplicationStats = async () => {
  const { data } = await axiosClient.get('/applications/stats');
  return data;
};

export const createApplication = async (payload) => {
  const { data } = await axiosClient.post('/applications', payload);
  return data;
};

export const updateApplication = async (id, payload) => {
  const { data } = await axiosClient.put(`/applications/${id}`, payload);
  return data;
};

export const deleteApplication = async (id) => {
  const { data } = await axiosClient.delete(`/applications/${id}`);
  return data;
};
