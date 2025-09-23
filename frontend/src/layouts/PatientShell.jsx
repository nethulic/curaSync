import React from "react";
import { Outlet } from "react-router-dom";
import NavBar from "../components/NavBar"; // your existing patient NavBar

export default function PatientShell() {
  return (
    <>
      <NavBar />
      <Outlet />
    </>
  );
}
