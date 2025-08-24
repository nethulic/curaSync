













import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import PatientProfile from "./components/PatientProfile";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const handleLogin = (token) => {
    setToken(token);
    localStorage.setItem("token", token);
  };

  const handleLogout = () => {
    setToken("");
    localStorage.removeItem("token");
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={token ? <Navigate to="/profile" /> : <Login onLogin={handleLogin} />}
        />
        <Route
          path="/register"
          element={token ? <Navigate to="/profile" /> : <Register />}
        />
        <Route
          path="/profile"
          element={token ? <PatientProfile token={token} logout={handleLogout} /> : <Navigate to="/login" />}
        />
        <Route path="*" element={<Navigate to={token ? "/profile" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;
















/*

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./components/Register";
import Login from "./components/Login";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;







/*
import React, { useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import PatientProfile from "./components/PatientProfile";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const handleLogin = (token) => {
    setToken(token);
    localStorage.setItem("token", token);
  };

  const handleLogout = () => {
    setToken("");
    localStorage.removeItem("token");
  };

  if (!token) {
    return (
      <div>
        <h1>CuraSync Patient Demo</h1>
        <Register />
        <LoginWrapper onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div>
      <h1>Welcome to CuraSync</h1>
      <button onClick={handleLogout}>Logout</button>
      <PatientProfile token={token} logout={handleLogout} />
    </div>
  );
}

// Wrapper for Login to pass token up
const LoginWrapper = ({ onLogin }) => {
  return <Login onLogin={onLogin} />;
};

export default App;
*/