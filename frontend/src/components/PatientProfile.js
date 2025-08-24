// frontend/src/components/PatientProfile.js
import React, { useEffect, useState } from "react";
import { getPatientProfile, updatePatientProfile, deletePatientProfile } from "../services/api";

const PatientProfile = ({ token }) => {
  const [patient, setPatient] = useState({});
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");

  // Fetch patient data on component load
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getPatientProfile(token);
        setPatient(res.data);
        setForm({
          name: res.data.name,
          email: res.data.email,
          age: res.data.age,
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, [token]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await updatePatientProfile(patient._id, form, token);
      setPatient(res.data.patient);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setMessage(err.response?.data?.message || "Error updating profile");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete your account?")) return;
    try {
      await deletePatientProfile(patient._id, token);
      setMessage("Account deleted successfully!");
      // Optionally redirect to login page
    } catch (err) {
      setMessage(err.response?.data?.message || "Error deleting account");
    }
  };

  return (
    <div>
      <h2>My Profile</h2>
      <form onSubmit={handleUpdate}>
        <input name="name" value={form.name || ""} onChange={handleChange} placeholder="Name" />
        <input name="email" value={form.email || ""} onChange={handleChange} placeholder="Email" />
        <input name="age" value={form.age || ""} onChange={handleChange} placeholder="Age" type="number" />
        <input name="password" value={form.password || ""} onChange={handleChange} placeholder="New Password" type="password" />
        <button type="submit">Update Profile</button>
      </form>
      <button onClick={handleDelete} style={{ marginTop: "10px", background: "red", color: "white" }}>
        Delete Account
      </button>
      {message && <p>{message}</p>}
    </div>
  );
};

export default PatientProfile;
