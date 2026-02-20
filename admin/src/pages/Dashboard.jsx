import React, { useState } from "react";
import DailyView from "../components/DailyView";
import WeeklyView from "../components/WeeklyView";
import MonthlyView from "../components/MonthlyView";
import FinanceModule from "../components/FinanceModule";
import { Calendar, Grid3x3, LayoutGrid, DollarSign } from "lucide-react";

const Dashboard = () => {
  const [view, setView] = useState("daily"); // daily, weekly, monthly, finance

  const views = [
    { id: "daily", name: "Daily View", icon: <Calendar className="w-4 h-4" /> },
    { id: "weekly", name: "Weekly View", icon: <Grid3x3 className="w-4 h-4" /> },
    { id: "monthly", name: "Monthly View", icon: <LayoutGrid className="w-4 h-4" /> },
    { id: "finance", name: "Finance", icon: <DollarSign className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full p-4 md:p-6">
      {/* View Switcher */}
      <div className="mb-6">
        <div className="inline-flex bg-white rounded-lg border border-gray-200 p-1 shadow-sm">
          {views.map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                view === v.id
                  ? "bg-green-600 text-white shadow-sm"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              {v.icon}
              {v.name}
            </button>
          ))}
        </div>
      </div>

      {/* View Content */}
      <div className="w-full">
        {view === "daily" && <DailyView />}
        {view === "weekly" && <WeeklyView />}
        {view === "monthly" && <MonthlyView />}
        {view === "finance" && <FinanceModule />}
      </div>
    </div>
  );
};

export default Dashboard;
