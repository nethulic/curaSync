import axios from "axios";

const API_URL = "http://localhost:5000/api/patients";

export const registerPatient = (data) => {
  return axios.post(`${API_URL}/register`, data);
};

export const loginPatient = (data) => {
  return axios.post(`${API_URL}/login`, data);
};

// Profile APIs
export const getPatientProfile = (token) => 
  axios.get(`${API_URL}/me`, { headers: { Authorization: `Bearer ${token}` } });

export const updatePatientProfile = (id, data, token) => 
  axios.put(`${API_URL}/${id}`, data, { headers: { Authorization: `Bearer ${token}` } });

export const deletePatientProfile = (id, token) => 
  axios.delete(`${API_URL}/${id}`, { headers: { Authorization: `Bearer ${token}` } });