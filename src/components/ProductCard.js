import { IconPawFilled, IconShoppingCart } from "@tabler/icons-react";
import { Notyf } from "notyf";
import "notyf/notyf.min.css";
import { useContext, useState } from "react";
import { Button, Card } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import UserContext from "../context/UserContext";

export default function ProductCard({ productProp }) {
    const { _id, name, price } = productProp;
    const { user } = useContext(UserContext);
    const notyf = new Notyf();
    const navigate = useNavigate();
    const [isHovered, setIsHovered] = useState(false);

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        fetch(`${process.env.REACT_APP_API_BASE_URL}cart/get-cart`, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
        })
            .then(async (res) => {
                const data = await res.json();

                if (!res.ok || data?.cart.length === 0) {
                    addToCart();
                    return;
                }

                const cartItems = data.cart.cartItems;
                const existingItem = cartItems.find(
                    (item) => item.productId === _id
                );

                if (existingItem) {
                    fetch(
                        `${process.env.REACT_APP_API_BASE_URL}cart/update-cart-quantity`,
                        {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${localStorage.getItem(
                                    "token"
                                )}`,
                            },
                            body: JSON.stringify({
                                productId: _id,
                                newQuantity: existingItem.quantity + 1,
                            }),
                        }
                    )
                        .then((res) => res.json())
                        .then((result) => {
                            if (result.message) {
                                notyf.success(result.message);
                            } else {
                                notyf.success("Cart updated");
                            }
                        })
                        .catch(() => {
                            notyf.error("Failed to update cart");
                        });
                } else {
                    addToCart();
                }
            })
            .catch((error) => {
                console.log(error);
                notyf.error("Something went wrong while fetching cart");
            });
    };

    const addToCart = () => {
        return fetch(`${process.env.REACT_APP_API_BASE_URL}cart/add-to-cart`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: JSON.stringify({
                productId: _id,
                quantity: 1,
            }),
        })
            .then(async (res) => {
                const result = await res.json();
                if (res.ok) {
                    notyf.success(result.message || "Item added to cart");
                } else {
                    notyf.error(result.message || "Failed to add item");
                }
            })
            .catch(() => {
                notyf.error("Something went wrong");
            });
    };

    return (
        <Card
            className="border border-dark border-2 shadow-sm h-100 "
            style={{
                width: "100%",
                maxWidth: "280px",
                transition: "transform 0.3s ease, boxShadow 0.3s ease",
                transform: isHovered ? "scale(1.03)" : "scale(1)",
                boxShadow: isHovered
                    ? "0 8px 16px rgba(0, 0, 0, 0.15)"
                    : "none",
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <Link
                to={`/products/${_id}`}
                style={{ textDecoration: "none", color: "inherit" }}
                className="flex-grow-1"
            >
                <Card.Body className="d-flex flex-column pb-1">
                    <Card.Header className="p-0">
                        <div
                            className="mb-3"
                            style={{
                                position: "relative",
                                width: "100%",
                                paddingBottom: "75%", // 4:3 aspect ratio
                                overflow: "hidden",
                                borderRadius: "0.5rem",
                                backgroundColor: "#f0f0f0",
                            }}
                        >
                            <div
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    width: "100%",
                                    height: "100%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    backgroundColor: "#ddd",
                                }}
                            >
                                <IconPawFilled size={48} color="#888" />
                            </div>
                        </div>
                    </Card.Header>
                    <Card.Title
                        as="h6"
                        className="text-center px-2 py-1 border border-success text-dark rounded "
                        style={{
                            fontSize: "1rem",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                        }}
                        title={name}
                    >
                        {name}
                    </Card.Title>

                    <div className="fw-bold text-center ">
                        ₱
                        {price.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </div>
                </Card.Body>
                <Card.Footer className="pb-3 pt-0 border-0">
                    <div>
                        {user.id ? (
                            <Button
                                variant="success"
                                onClick={handleAddToCart}
                                className="d-flex w-100 gap-2 justify-content-center"
                            >
                                <IconShoppingCart />
                                Add to Cart
                            </Button>
                        ) : (
                            <Button
                                variant="primary"
                                onClick={() => navigate("/login")}
                                className="w-100"
                            >
                                Login to Add
                            </Button>
                        )}
                    </div>
                </Card.Footer>
            </Link>
        </Card>
    );
}
