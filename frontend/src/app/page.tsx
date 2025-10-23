"use client";

import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "../Views/auth/page";
import Sidebar from "../Components/Sidebar/Sidebar";
import DashboardView from "../Views/admin/Dashboard/page";
import ItemView from "../Views/admin/Item/page";
import MovementView from "../Views/admin/Movement/page";
import UserView from "../Views/admin/User/page";
import Page from "../Views/staff/page"; // staff view

export default function HomePage() {
  const [user, setUser] = useState<{ userID: number; role: string } | null>(null);
  const [isOpen, setIsOpen] = useState(true);

  // Always call hooks at the top level
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  // Conditional rendering AFTER hooks
  if (!user) {
    return (
      <Login
        onLoginSuccess={(rawUser) => {
          const userData = {
            userID: rawUser.userID,
            role: rawUser.role?.toLowerCase() || "",
          };
          setUser(userData);
          localStorage.setItem("user", JSON.stringify(userData));
        }}
      />
    );
  }

  return (
    <Router>
      <div className="app-container" style={{ display: "flex", position: "relative" }}>
        <Sidebar user={user} isOpen={isOpen} setIsOpen={setIsOpen} />
        <main
          className="main-content"
          style={{
            marginLeft: isOpen ? "220px" : "60px",
            transition: "margin-left 0.3s ease",
            padding: "1rem",
            flex: 1
          }}
        >
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            style={{
              position: "absolute",
              top: "1rem",
              right: "1rem",
              padding: "0.5rem 1rem",
              backgroundColor: "#e74c3c",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Logout
          </button>

          <Routes>
            {user.role === "admin" && (
              <>
                <Route path="/" element={<DashboardView />} />
                <Route path="/items" element={<ItemView />} />
                <Route path="/movements" element={<MovementView />} />
                <Route path="/users" element={<UserView />} />
              </>
            )}
            {user.role === "staff" && (
              <>
                <Route path="/" element={<Page />} />
                <Route path="/stock-in" element={<Page />} />
                <Route path="/stock-out" element={<Page />} />
              </>
            )}
          </Routes>
        </main>
      </div>
    </Router>
  );
}