import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { fetchCampaigns, fetchHealth } from "../api/adpackApi.js";

const AdPlannerContext = createContext(null);

export function AdPlannerProvider({ children }) {
  const [campaigns, setCampaigns] = useState([]);
  const [budget, setBudget] = useState(100);
  const [defaultBudget, setDefaultBudget] = useState(100);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [bootstrapError, setBootstrapError] = useState(null);
  const [apiOnline, setApiOnline] = useState(null);

  const loadInitialData = useCallback(async ({ resetBudget = true } = {}) => {
    setIsBootstrapping(true);
    setBootstrapError(null);

    try {
      const [campaignData, healthData] = await Promise.all([
        fetchCampaigns(),
        fetchHealth().catch(() => null),
      ]);

      setCampaigns(campaignData.campaigns ?? []);
      const serverDefaultBudget =
        typeof campaignData.defaultBudget === "number"
          ? campaignData.defaultBudget
          : 100;
      setDefaultBudget(serverDefaultBudget);
      if (resetBudget) {
        setBudget(serverDefaultBudget);
      }
      setApiOnline(healthData?.status === "ok");
    } catch (err) {
      setBootstrapError(err.message);
      setApiOnline(false);
    } finally {
      setIsBootstrapping(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData({ resetBudget: true });
  }, [loadInitialData]);

  const addCampaign = useCallback((newAd) => {
    setCampaigns((prev) => [...prev, newAd]);
  }, []);

  const updateCampaign = useCallback((originalId, updatedAd) => {
    setCampaigns((prev) =>
      prev.map((item) => (item.id === originalId ? updatedAd : item))
    );
  }, []);

  const deleteCampaign = useCallback((adId) => {
    setCampaigns((prev) => prev.filter((item) => item.id !== adId));
  }, []);

  const resetCampaigns = useCallback(async () => {
    await loadInitialData({ resetBudget: false });
  }, [loadInitialData]);

  return (
    <AdPlannerContext.Provider
      value={{
        campaigns,
        budget,
        setBudget,
        defaultBudget,
        isBootstrapping,
        bootstrapError,
        apiOnline,
        loadInitialData,
        addCampaign,
        updateCampaign,
        deleteCampaign,
        resetCampaigns,
      }}
    >
      {children}
    </AdPlannerContext.Provider>
  );
}

export function useAdPlanner() {
  const context = useContext(AdPlannerContext);
  if (!context) {
    throw new Error("useAdPlanner must be used within an AdPlannerProvider.");
  }
  return context;
}
