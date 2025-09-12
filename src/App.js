import AppNavbar from "./components/AppNavbar";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Logout from "./pages/Logout";
import Error from "./pages/Error";
import { Container } from "react-bootstrap";
import AddProduct from "./pages/AddProduct";
import ResetPassword from "./components/ResetPassword";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { useState, useEffect } from "react";
import { UserProvider } from "./context/UserContext";
import CartViewPage from "./pages/CartViewPage";
import ProductDetails from "./pages/ProductDetails";
import MyOrdersPage from "./pages/MyOrdersPage";

import "notyf/notyf.min.css";

function App() {
    const [user, setUser] = useState({ id: null, isAdmin: null });

    // ✅ Safer unsetUser: clears only token, preserves remembered credentials
    function unsetUser() {
        const savedEmail = localStorage.getItem("rememberedEmail");
        const savedPassword = localStorage.getItem("rememberedPassword");

        localStorage.clear(); // Clear everything first

        // Restore remembered credentials if they existed
        if (savedEmail) localStorage.setItem("rememberedEmail", savedEmail);
        if (savedPassword)
            localStorage.setItem("rememberedPassword", savedPassword);

        setUser({ id: null, isAdmin: null });
    }

    useEffect(() => {
        retrieveUserDetails();
    }, []);

    function retrieveUserDetails() {
        const token = localStorage.getItem("token");

        if (token) {
            fetch(`${process.env.REACT_APP_API_BASE_URL}users/details`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
                .then((res) => {
                    if (!res.ok) {
                        throw new Error("Unauthorized");
                    }
                    return res.json();
                })
                .then((data) => {
                    setUser({
                        id: data._id,
                        isAdmin: data.isAdmin,
                    });
                })
                .catch((err) => {
                    console.log("Token invalid or expired:", err);
                    setUser({ id: null, isAdmin: null });
                });
        } else {
            setUser({ id: null, isAdmin: null });
        }
    }

    return (
        <UserProvider value={{ user, setUser, unsetUser }}>
            <Router>
                <AppNavbar />
                <Container>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/addProduct" element={<AddProduct />} />
                        <Route path="/products" element={<Products />} />
                        <Route
                            path="/products/:id"
                            element={<ProductDetails />}
                        />
                        <Route
                            path="/resetPassword"
                            element={<ResetPassword />}
                        />
                        <Route path="/register" element={<Register />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/logout" element={<Logout />} />
                        <Route path="/cart" element={<CartViewPage />} />
                        <Route path="/orders" element={<MyOrdersPage />} />
                        <Route path="*" element={<Error />} />
                    </Routes>
                </Container>
            </Router>
        </UserProvider>
    );
}

export default App;
