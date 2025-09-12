import React from "react";

// will serve as the container of the data (value, object, array) or functions that we want to provide to other components / pages
const UserContext = React.createContext();

// this will serve as the provider of the data (value, object, array) or functions to all components / pages
export const UserProvider = UserContext.Provider;

export default UserContext;