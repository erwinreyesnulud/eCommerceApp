import {
    IconCaretLeftFilled,
    IconPawFilled,
    IconShoppingCart,
} from "@tabler/icons-react";
import { Notyf } from "notyf";
import { useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";

const ProductDetails = () => {
    const [quantity, setQuantity] = useState(1);
    const { id } = useParams();
    const navigate = useNavigate();
    const notyf = new Notyf();
    let [product, setProduct] = useState({
        name: "",
        description: "",
        price: "",
    });

    const handleAddToCart = () => {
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
                    (item) => item.productId === id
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
                                productId: id,
                                newQuantity: existingItem.quantity + quantity,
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
            .catch(() => {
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
                productId: id,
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

    useEffect(() => {
        fetch(`${process.env.REACT_APP_API_BASE_URL}products/${id}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
        })
            .then((res) => res.json())
            .then((data) => setProduct(data))
            .catch((err) => console.error("API error:", err));
    }, [id]);

    return (
        <>
            <div className="container mt-4 " style={{ maxWidth: "500px" }}>
                <Button
                    variant="secondary"
                    onClick={() => navigate(-1)}
                    className="my-3"
                >
                    <IconCaretLeftFilled />
                    Back
                </Button>
                <div className="card p-3 shadow-sm">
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
                    <h3>{product.name}</h3>
                    <p className="text-muted">{product.description}</p>
                    <h5 className="fw-bold">
                        ₱
                        {parseFloat(product.price).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </h5>
                    <div className="d-flex flex-row gap-3">
                        <div className="d-flex align-items-center gap-2 ">
                            <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => setQuantity(quantity - 1)}
                                className="fw-bold py-1"
                            >
                                −
                            </Button>

                            <div className="d-flex px-3 py-1 border border-dark border-1 rounded flex-grow-1 justify-content-center">
                                {quantity}
                            </div>

                            <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => setQuantity(quantity + 1)}
                                className="fw-bold"
                            >
                                +
                            </Button>
                        </div>
                        <Button
                            variant="success"
                            onClick={handleAddToCart}
                            className="d-flex w-100 gap-2 justify-content-center"
                        >
                            <IconShoppingCart />
                            Add to Cart
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProductDetails;
