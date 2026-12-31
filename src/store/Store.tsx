import React, { createContext, Dispatch, ReactNode, useContext, useEffect, useReducer, useState } from 'react';
import { Action, initialState, reducer, State } from './reducer';

/**
 * In-memory stand-in for the backend. Customer, kitchen and owner screens all
 * read this one store, which is why an order shows up everywhere at once.
 * For the real product, replace this with API calls and a live subscription.
 */
const Context = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, undefined, () => initialState());
  return <Context.Provider value={{ state, dispatch }}>{children}</Context.Provider>;
};

export const useStore = () => {
  const value = useContext(Context);
  if (!value) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return value;
};

/** Current time, refreshed so that opening status and timers stay right. */
export const useNow = (everyMs = 30000) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(t);
  }, [everyMs]);
  return now;
};
