import { useState } from "react";
import SidebarLayout from "./components/SidebarLayout.jsx";
import { AdPlannerProvider } from "./context/AdPlannerContext.jsx";
import AdManagementPage from "./pages/AdManagementPage.jsx";
import BenchmarksPage from "./pages/BenchmarksPage.jsx";
import ComparisonPage from "./pages/ComparisonPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import OptimizerPage from "./pages/OptimizerPage.jsx";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <DashboardPage onNavigate={setActivePage} />;
      case "ads":
        return <AdManagementPage />;
      case "optimizer":
        return <OptimizerPage />;
      case "comparison":
        return <ComparisonPage />;
      case "benchmarks":
        return <BenchmarksPage />;
      default:
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <AdPlannerProvider>
      <SidebarLayout activePage={activePage} onNavigate={setActivePage}>
        {renderPage()}
      </SidebarLayout>
    </AdPlannerProvider>
  );
}
