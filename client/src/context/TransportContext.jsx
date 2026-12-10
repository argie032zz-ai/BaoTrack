import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import routeService from "../services/routeService";
import fareService from "../services/fareService";
import disputeService from "../services/disputeService";
import permitService from "../services/permitService";
import queueService from "../services/queueService";

const TransportContext = createContext(null);

const initialData = {
  routes: [],
  fares: [],
  disputes: [],
  permits: [],
  queueLogs: [],
};

const initialErrors = {
  routes: null,
  fares: null,
  disputes: null,
  permits: null,
  queueLogs: null,
};

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

function getRequestsForRole(role) {
  // Dispatcher dashboard
  if (role === "dispatcher") {
    return [
      { key: "routes", request: routeService.getAll },
      { key: "queueLogs", request: queueService.getAll },
    ];
  }

  // Commuter dashboard
  if (role === "commuter") {
    return [
      { key: "routes", request: routeService.getAll },
      { key: "fares", request: fareService.getAll },
    ];
  }

  // Admin and TODA dashboards
  return [
    { key: "routes", request: routeService.getAll },
    { key: "fares", request: fareService.getAll },
    { key: "disputes", request: disputeService.getAll },
    { key: "permits", request: permitService.getAll },
    { key: "queueLogs", request: queueService.getAll },
  ];
}

export function TransportProvider({ children }) {
  const { user } = useAuth();

  const role = normalizeRole(user?.role);

  const [data, setData] = useState(initialData);
  const [errors, setErrors] = useState(initialErrors);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    setLoading(true);

    const requests = getRequestsForRole(role);

    // Start with empty values for resources not requested by this role.
    const updatedData = { ...initialData };
    const updatedErrors = { ...initialErrors };

    try {
      const results = await Promise.allSettled(
        requests.map(({ request }) => request()),
      );

      results.forEach((result, index) => {
        const key = requests[index].key;

        if (result.status === "fulfilled") {
          updatedData[key] = Array.isArray(result.value) ? result.value : [];

          updatedErrors[key] = null;
        } else {
          updatedData[key] = [];

          updatedErrors[key] =
            result.reason?.message || `Unable to load ${key}.`;
        }
      });

      setData(updatedData);
      setErrors(updatedErrors);

      // console.log("Transport data loading results:", {
      //   data: updatedData,
      //   errors: updatedErrors,
      // });

      return {
        data: updatedData,
        errors: updatedErrors,
      };
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const value = {
    ...data,
    errors,
    loading,
    refreshData,
  };

  return (
    <TransportContext.Provider value={value}>
      {children}
    </TransportContext.Provider>
  );
}

export function useTransport() {
  const context = useContext(TransportContext);

  if (!context) {
    throw new Error("useTransport must be used inside a TransportProvider.");
  }

  return context;
}

export default TransportContext;
