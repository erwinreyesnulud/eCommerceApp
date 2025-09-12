import { useContext, useEffect, useState } from "react";
import { Button, Form, Nav } from "react-bootstrap";
import { Navigate, NavLink } from "react-router-dom";
import UserContext from "../context/UserContext";
import { Notyf } from "notyf";

export default function Login() {
    const notyf = new Notyf();
    const { user, setUser } = useContext(UserContext);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isActive, setIsActive] = useState(true);

    // ✅ Load remembered credentials on mount
    useEffect(() => {
        const savedEmail = localStorage.getItem("rememberedEmail");
        const savedPassword = localStorage.getItem("rememberedPassword");

        if (savedEmail && savedPassword) {
            setEmail(savedEmail);
            setPassword(savedPassword);
            setRememberMe(true);
        }
    }, []);

    useEffect(() => {
        setIsActive(email !== "" && password !== "");
    }, [email, password]);

    function authenticate(e) {
        e.preventDefault();

        fetch(`${process.env.REACT_APP_API_BASE_URL}users/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.access) {
                    localStorage.setItem("token", data.access);

                    // ✅ Save or clear remembered credentials
                    if (rememberMe) {
                        localStorage.setItem("rememberedEmail", email);
                        localStorage.setItem("rememberedPassword", password);
                    } else {
                        localStorage.removeItem("rememberedEmail");
                        localStorage.removeItem("rememberedPassword");
                    }

                    retrieveUserDetails(data.access);

                    setEmail("");
                    setPassword("");
                    notyf.success("You are now logged in");
                } else if (data.message === "Incorrect email or password") {
                    notyf.error("Incorrect email or password");
                } else {
                    notyf.error(`${email} does not exist`);
                }
            });
    }

    function retrieveUserDetails(token) {
        fetch(`${process.env.REACT_APP_API_BASE_URL}users/details`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then((res) => res.json())
            .then((data) => {
                setUser({
                    id: data._id,
                    isAdmin: data.isAdmin,
                });
            });
    }

    if (user.id) {
        return <Navigate to="/" />;
    }

    return (
        <div className="d-flex justify-content-center align-items-center mt-5">
            <div className="w-100" style={{ maxWidth: "500px" }}>
                <Form
                    onSubmit={authenticate}
                    className="d-flex flex-column align-items-center justify-content-center rounded p-4 gap-2"
                    style={{
                        borderStyle: "solid",
                        borderColor: "#198754",
                        borderWidth: "2px",
                        borderRadius: "0.5rem",
                    }}
                >
                    <h1 className="mb-3 text-center">Login</h1>

                    <Form.Group className="w-100">
                        <Form.Label>Email address</Form.Label>
                        <Form.Control
                            type="email"
                            placeholder="Enter email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3 w-100">
                        <Form.Label className="mb-0">Password</Form.Label>
                        <Form.Control
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <div className="d-flex justify-content-between mt-2">
                            <div>
                                <Form.Check
                                    type="checkbox"
                                    id="rememberMe"
                                    label="Remember Me"
                                    checked={rememberMe}
                                    onChange={() => setRememberMe(!rememberMe)}
                                />
                            </div>
                            <div className="d-flex justify-content-between align-items-center">
                                <Form.Check
                                    type="checkbox"
                                    id="showPassword"
                                    label="Show Password"
                                    onChange={() =>
                                        setShowPassword(!showPassword)
                                    }
                                />
                            </div>
                        </div>
                    </Form.Group>

                    <Button
                        variant="primary"
                        type="submit"
                        id="loginBtn"
                        className="w-100"
                        disabled={!isActive}
                    >
                        Login
                    </Button>

                    <Nav.Link
                        as={NavLink}
                        to="/register"
                        className="mt-3 text-primary text-decoration-underline"
                    >
                        Create Account
                    </Nav.Link>
                </Form>
            </div>
        </div>
    );
}
