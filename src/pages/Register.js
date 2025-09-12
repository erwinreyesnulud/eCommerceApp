import { Form, Button } from "react-bootstrap";
import { useState, useEffect, useContext } from "react";
import { Navigate } from "react-router-dom";
import UserContext from "../context/UserContext";
import Swal from "sweetalert2";

export default function Register() {
    const { user } = useContext(UserContext);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [mobileNo, setMobileNo] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [isActive, setIsActive] = useState(false);

    // Enable submit button only if all fields are filled
    useEffect(() => {
        if (
            firstName !== "" &&
            lastName !== "" &&
            email !== "" &&
            mobileNo !== "" &&
            password !== "" &&
            confirmPassword !== ""
        ) {
            setIsActive(true);
        } else {
            setIsActive(false);
        }
    }, [firstName, lastName, email, mobileNo, password, confirmPassword]);

    async function registerUser(e) {
        e.preventDefault();

        if (password !== confirmPassword) {
            Swal.fire(
                "Password Mismatch",
                "Passwords do not match.",
                "warning"
            );
            return;
        }

        const payload = {
            firstName,
            lastName,
            email,
            mobileNo,
            password,
        };

        try {
            const res = await fetch(
                `${process.env.REACT_APP_API_BASE_URL}users/register`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                }
            );

            const data = await res.json();

            if (res.ok && data.message === "Registered Successfully") {
                // Clear form
                setFirstName("");
                setLastName("");
                setEmail("");
                setMobileNo("");
                setPassword("");
                setConfirmPassword("");

                Swal.fire("Success!", data.error, "success");
            } else if (
                data.error === "Invalid email format" ||
                data.error === "Invalid mobile number" ||
                data.error === "Password must be at least 8 characters long" ||
                data.error === "Email already registered"
            ) {
                Swal.fire({
                    text: data.error,
                    icon: "error",
                });
            } else {
                Swal.fire(
                    "Error",
                    data.error || "Something went wrong",
                    "error"
                );
            }
        } catch (error) {
            console.error("Registration error:", error);
            Swal.fire("Network Error", "Please try again later.", "error");
        }
    }

    if (user.id) {
        return <Navigate to="/" />;
    }

    return (
        <div className="d-flex justify-content-center align-items-center mt-5 ">
            <div className="w-100" style={{ maxWidth: "500px" }}>
                <Form
                    onSubmit={registerUser}
                    className="d-flex flex-column align-items-center justify-content-center rounded p-4 gap-2"
                    style={{
                        borderStyle: "solid",
                        borderColor: "#198754", // Bootstrap's success green
                        borderWidth: "2px",
                        borderRadius: "0.5rem", // matches Bootstrap's `rounded`
                    }}
                >
                    <h1 className="mb-3 text-center">Register</h1>
                    <Form.Group className="w-100">
                        <Form.Label>First Name:</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Enter First Name"
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group className="w-100">
                        <Form.Label>Last Name:</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Enter Last Name"
                            required
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group className="w-100">
                        <Form.Label>Email:</Form.Label>
                        <Form.Control
                            type="email"
                            placeholder="Enter Email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group className="w-100">
                        <Form.Label>Mobile No:</Form.Label>
                        <Form.Control
                            type="tel"
                            placeholder="e.g. 09XXXXXXXXX"
                            required
                            value={mobileNo}
                            onChange={(e) => setMobileNo(e.target.value)}
                            title="Enter a valid Philippine mobile number (e.g., 09XXXXXXXXX or +639XXXXXXXXX)"
                        />
                    </Form.Group>

                    <Form.Group className="w-100">
                        <Form.Label>Password:</Form.Label>
                        <Form.Control
                            type="password"
                            placeholder="Enter Password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3 w-100">
                        <Form.Label>Confirm Password:</Form.Label>
                        <Form.Control
                            type="password"
                            placeholder="Confirm Password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </Form.Group>

                    <Button
                        variant="primary"
                        type="submit"
                        id="submitBtn"
                        disabled={!isActive}
                    >
                        Submit
                    </Button>
                </Form>
            </div>
        </div>
    );
}
