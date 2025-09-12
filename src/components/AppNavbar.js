import { useContext, useState } from "react";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import { Link, NavLink } from "react-router-dom";
import { IconPawFilled } from "@tabler/icons-react";
import UserContext from "../context/UserContext";

export default function AppNavbar() {
    const { user } = useContext(UserContext);

    // Inline style for hover + scale effect (can be reused)
    const linkStyle = {
        transition: "transform 0.2s ease, color 0.2s ease",
    };
    const linkHoverStyle = {
        transform: "scale(1.1)",
        color: "#ffc107",
    };

    // Wrapper to simulate hover effect using state (optional)
    const HoverLink = ({ to, exact, children }) => {
        const [hovered, setHovered] = useState(false);
        return (
            <Nav.Link
                as={NavLink}
                to={to}
                exact={exact}
                className="text-white nav-link"
                style={
                    hovered ? { ...linkStyle, ...linkHoverStyle } : linkStyle
                }
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
            >
                {children}
            </Nav.Link>
        );
    };

    return (
        <Navbar expand="lg" className="bg-dark shadow-sm py-2" sticky="top">
            <Container fluid className="px-4">
                <Navbar.Brand
                    as={Link}
                    to="/"
                    className="d-flex align-items-center gap-2 fw-bold fs-4 text-white"
                >
                    <IconPawFilled color="white" />
                    PetcareNP
                </Navbar.Brand>

                <Navbar.Toggle
                    aria-controls="basic-navbar-nav"
                    className="bg-light"
                />

                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto d-flex align-items-center gap-4">
                        {!user.isAdmin && (
                            <HoverLink to="/" exact="true">
                                Home
                            </HoverLink>
                        )}
                        <HoverLink to="/products" exact="true">
                            Products
                        </HoverLink>

                        {user.id ? (
                            user.isAdmin ? (
                                <>
                                    <HoverLink to="/addProduct">
                                        Add Product
                                    </HoverLink>
                                    <HoverLink to="/logout">Logout</HoverLink>
                                </>
                            ) : (
                                <>
                                    <HoverLink to="/cart">Cart</HoverLink>
                                    <HoverLink to="/orders">
                                        My Orders
                                    </HoverLink>
                                    <HoverLink to="/logout">Logout</HoverLink>
                                </>
                            )
                        ) : (
                            <>
                                <HoverLink to="/login">Login</HoverLink>
                                <HoverLink to="/register">Register</HoverLink>
                            </>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}
