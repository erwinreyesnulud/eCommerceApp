import { Navigate } from "react-router-dom";
import { useEffect, useContext, useState } from "react";
import UserContext from "../context/UserContext";

export default function Logout() {
    const { setUser, unsetUser } = useContext(UserContext);
    const [loggedOut, setLoggedOut] = useState(false);

    useEffect(() => {
        unsetUser(); // clear localStorage
        setUser({ id: null, isAdmin: null }); // reset context state
        setLoggedOut(true); // flag to trigger redirect
    }, []);

    return loggedOut ? <Navigate to="/login" /> : null;
}
