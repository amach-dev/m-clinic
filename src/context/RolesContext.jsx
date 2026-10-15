import { createContext, useContext } from "react";

import useRoles from "../hooks/useRoles";

const RolesContext = createContext(null);

export function RolesProvider({ children }) {
  const rolesState = useRoles();

  return (
    <RolesContext.Provider value={rolesState}>
      {children}
    </RolesContext.Provider>
  );
}

export function useRolesContext() {
  const context = useContext(RolesContext);

  if (!context) {
    throw new Error(
      "useRolesContext must be used inside RolesProvider"
    );
  }

  return context;
}

export default RolesContext;