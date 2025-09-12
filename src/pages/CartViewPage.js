import { useEffect, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { Notyf } from "notyf";
import Swal from "sweetalert2";
import { IconPawFilled, IconX } from "@tabler/icons-react";

const notyf = new Notyf();

export default function CartViewPage() {
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchCart();
    }, []);

    const fetchCart = async () => {
        try {
            const res = await fetch(
                `${process.env.REACT_APP_API_BASE_URL}cart/get-cart`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            const data = await res.json();
            const rawItems = data.cart?.cartItems || [];

            const detailedItems = await Promise.all(
                rawItems.map(async (item) => {
                    const res = await fetch(
                        `${process.env.REACT_APP_API_BASE_URL}products/${item.productId}`
                    );
                    const product = await res.json();
                    return {
                        ...item,
                        productId: product,
                    };
                })
            );
            setCartItems(detailedItems);
            calculateTotal(detailedItems);
        } catch (error) {
            notyf.error("Failed to load cart");
        }
    };

    const calculateTotal = (items) => {
        const sum = items.reduce(
            (acc, item) => acc + item.productId.price * item.quantity,
            0
        );
        setTotal(sum);
    };

    const handleQuantityChange = (productId, newQty) => {
        fetch(
            `${process.env.REACT_APP_API_BASE_URL}cart/update-cart-quantity`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ productId, newQuantity: newQty }),
            }
        )
            .then((res) => res.json())
            .then(() => fetchCart());
    };

    const handleRemoveItem = (productId) => {
        fetch(
            `${process.env.REACT_APP_API_BASE_URL}cart/${productId}/remove-from-cart`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        )
            .then((res) => res.json())
            .then(() => {
                notyf.success("Item removed");
                fetchCart();
            });
    };

    const handleClearCart = () => {
        Swal.fire({
            title: "Are you sure?",
            text: "Do you really want to clear your cart?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, clear it!",
        }).then((result) => {
            if (result.isConfirmed) {
                fetch(`${process.env.REACT_APP_API_BASE_URL}cart/clear-cart`, {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })
                    .then((res) => res.json())
                    .then(() => {
                        notyf.success("Cart cleared");
                        fetchCart();
                    });
            }
        });
    };

    const handleCheckout = () => {
        Swal.fire({
            html: "<strong>Ready to place your order and treat your furry friend?</strong>",
            showCancelButton: true,
            confirmButtonText: "Place order",
            customClass: {
                confirmButton: "btn btn-success me-2",
                cancelButton: "btn btn-outline-secondary",
            },
            buttonsStyling: false, // Required to apply Bootstrap styles
        }).then((result) => {
            if (result.isConfirmed) {
                fetch(`${process.env.REACT_APP_API_BASE_URL}orders/checkout`, {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })
                    .then((res) => res.json())
                    .then((data) => {
                        if (data.message === "Order created successfully") {
                            fetch(
                                `${process.env.REACT_APP_API_BASE_URL}cart/clear-cart`,
                                {
                                    method: "PUT",
                                    headers: {
                                        Authorization: `Bearer ${token}`,
                                    },
                                }
                            )
                                .then(() => {
                                    Swal.fire(
                                        "Paw-some! Your order is on its way"
                                    );
                                    fetchCart(); // Refresh cart
                                })
                                .catch(() =>
                                    notyf.error(
                                        "Checkout done, but failed to clear cart"
                                    )
                                );
                        } else {
                            notyf.error(data.message || "Checkout failed");
                        }
                    })
                    .catch(() => notyf.error("Checkout error"));
            }
        });
    };

    return (
        <div className="container mt-5" style={{ minHeight: "80vh" }}>
            <h2 className="mb-4">Your Cart</h2>

            {cartItems.length === 0 ? (
                <p>Your cart is empty.</p>
            ) : (
                <>
                    <div className="row justify-content-center gx-4 gy-4 mb-4">
                        {cartItems.map((item) => (
                            <div
                                key={item.productId._id}
                                className="col-12 col-sm-6 col-md-4 col-lg-3 d-flex justify-content-center"
                            >
                                <div
                                    className="card border border-dark border-2 shadow-sm h-100"
                                    style={{
                                        width: "100%",
                                        maxWidth: "280px",
                                        minHeight: "340px",
                                        display: "flex",
                                        flexDirection: "column",
                                        justifyContent: "space-between",
                                    }}
                                >
                                    <div className="card-body d-flex flex-column pb-3">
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
                                                <IconPawFilled
                                                    size={48}
                                                    color="#888"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <h5 className="card-title mb-2 bg-light text-dark px-2 py-1 rounded text-center">
                                                {item.productId?.name || "N/A"}
                                            </h5>
                                            <p className="card-text text-muted mb-2 text-center">
                                                ₱
                                                {item.productId?.price
                                                    ? item.productId.price.toLocaleString(
                                                          undefined,
                                                          {
                                                              minimumFractionDigits: 2,
                                                              maximumFractionDigits: 2,
                                                          }
                                                      )
                                                    : "0.00"}
                                            </p>
                                        </div>
                                        <div className="d-flex align-items-center justify-content-between mt-auto gap-2 mb-2">
                                            <span className="fw-semibold border border-success bg-success text-white px-3 py-1 rounded flex-grow-1 text-center">
                                                ₱
                                                {item.productId?.price &&
                                                item.quantity
                                                    ? (
                                                          item.productId.price *
                                                          item.quantity
                                                      ).toLocaleString(
                                                          undefined,
                                                          {
                                                              minimumFractionDigits: 2,
                                                              maximumFractionDigits: 2,
                                                          }
                                                      )
                                                    : "0.00"}
                                            </span>
                                        </div>
                                        <div className="d-flex justify-content-between">
                                            <div className="d-flex align-items-center gap-2 ">
                                                <Button
                                                    variant="outline-secondary"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.productId._id,
                                                            Math.max(
                                                                item.quantity -
                                                                    1,
                                                                1
                                                            )
                                                        )
                                                    }
                                                    className="fw-bold py-1"
                                                >
                                                    −
                                                </Button>

                                                <div className="d-flex px-3 py-1 border border-dark border-1 rounded flex-grow-1 justify-content-center">
                                                    {item.quantity}
                                                </div>

                                                <Button
                                                    variant="outline-secondary"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item.productId._id,
                                                            item.quantity + 1
                                                        )
                                                    }
                                                    className="fw-bold"
                                                >
                                                    +
                                                </Button>
                                            </div>
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                onClick={() =>
                                                    handleRemoveItem(
                                                        item.productId._id
                                                    )
                                                }
                                            >
                                                <IconX />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {cartItems.length === 1 && (
                        <div className="text-muted text-center mt-3">
                            Add more products to get the best experience!
                        </div>
                    )}

                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-stretch mt-5 gap-3">
                        <div className="d-block d-md-none w-100 d-flex justify-content-center">
                            <div
                                className="bg-light border border-secondary rounded p-4 text-center w-100"
                                style={{
                                    fontSize: "1.5rem",
                                    fontWeight: "600",
                                    maxWidth: "300px",
                                    borderWidth: "2px",
                                }}
                            >
                                <div>Total:</div>
                                <div className="text-primary">
                                    ₱
                                    {total.toLocaleString("en-PH", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="d-none d-md-flex flex-grow-1">
                            <div
                                className="bg-light border border-secondary rounded p-4 ms-auto"
                                style={{
                                    fontSize: "1.5rem",
                                    fontWeight: "600",
                                    maxWidth: "300px",
                                    width: "100%",
                                    borderWidth: "2px",
                                }}
                            >
                                <span>Total: </span>
                                <span className="text-primary">
                                    ₱
                                    {total.toLocaleString("en-PH", {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })}
                                </span>
                            </div>
                        </div>

                        <div className="d-flex flex-column align-items-end gap-3">
                            <Button
                                variant="danger"
                                onClick={handleClearCart}
                                className="w-100 text-white"
                            >
                                Clear Cart
                            </Button>

                            <Button
                                variant="primary"
                                className="w-100"
                                onClick={handleCheckout}
                            >
                                Checkout
                            </Button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
