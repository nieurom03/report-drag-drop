import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Report, QueryResult } from '../types';

interface AppState {
  currentReport: Report | null;
  queryResults: QueryResult | null;
  isExecuting: boolean;
}

interface AppContextType {
  state: AppState;
  setCurrentReport: (report: Report | null) => void;
  setQueryResults: (results: QueryResult | null) => void;
  setIsExecuting: (isExecuting: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    currentReport: null,
    queryResults: null,
    isExecuting: false,
  });

  const setCurrentReport = (report: Report | null) => {
    setState((prev) => ({ ...prev, currentReport: report }));
  };

  const setQueryResults = (results: QueryResult | null) => {
    setState((prev) => ({ ...prev, queryResults: results }));
  };

  const setIsExecuting = (isExecuting: boolean) => {
    setState((prev) => ({ ...prev, isExecuting }));
  };

  return (
    <AppContext.Provider
      value={{
        state,
        setCurrentReport,
        setQueryResults,
        setIsExecuting,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
