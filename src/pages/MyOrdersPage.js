import { useEffect, useState } from "react";
import { Container, Table } from "react-bootstrap";
import { Notyf } from "notyf";
import "notyf/notyf.min.css";

const notyf = new Notyf();

export default function OrderPage() {
    const [orders, setOrders] = useState([]);
    const [productNames, setProductNames] = useState({});

    const token = localStorage.getItem("token");

    useEffect(() => {
        getOrders();
    }, []);

    const getOrders = () => {
        fetch(`${process.env.REACT_APP_API_BASE_URL}orders/my-orders`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then((res) => res.json())
            .then(async (data) => {
                if (data.orders) {
                    setOrders(data.orders);

                    // Collect unique product IDs
                    const uniqueIds = new Set();
                    data.orders.forEach((order) => {
                        order.productsOrdered.forEach((item) =>
                            uniqueIds.add(item.productId)
                        );
                    });

                    // Fetch product names
                    const productDetails = await Promise.all(
                        [...uniqueIds].map((id) =>
                            fetch(
                                `${process.env.REACT_APP_API_BASE_URL}products/${id}`
                            )
                                .then((res) => res.json())
                                .then((product) => ({ id, name: product.name }))
                        )
                    );

                    const nameMap = {};
                    productDetails.forEach(({ id, name }) => {
                        nameMap[id] = name;
                    });

                    setProductNames(nameMap);
                }
            })
            .catch(() => notyf.error("Error loading orders."));
    };

    return (
        <div className="container mt-5">
            <h2>My Orders</h2>
            {orders.length === 0 ? (
                <p>Your cart’s lonely — throw it a bone!</p>
            ) : (
                orders.map((order, index) => {
                    const orderTotal = order.productsOrdered.reduce(
                        (acc, item) => acc + item.subtotal,
                        0
                    );

                    const rawDate = new Date(order.orderedOn);

                    const formattedDate = rawDate.toLocaleString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                    });

                    return (
                        <div
                            key={order._id}
                            className="mb-4 border p-3 rounded shadow-sm bg-success text-white"
                        >
                            <div
                                className={
                                    "d-flex flex-row justify-content-between"
                                }
                            >
                                <h5>Order #{index + 1}</h5>
                                <p>{formattedDate}</p>
                            </div>
                            <Table striped bordered hover responsive>
                                <thead>
                                    <tr className="text-center">
                                        <th>Product</th>
                                        <th>Quantity</th>
                                        <th>Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.productsOrdered.map((item, i) => (
                                        <tr key={i} className="text-center">
                                            <td>
                                                {productNames[item.productId] ||
                                                    "Loading..."}
                                            </td>
                                            <td>{item.quantity}</td>
                                            <td>₱{item.subtotal.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                    <tr className="fw-bold text-center">
                                        <td colSpan={2}>Total</td>
                                        <td>₱{orderTotal.toFixed(2)}</td>
                                    </tr>
                                </tbody>
                            </Table>
                        </div>
                    );
                })
            )}
        </div>
    );
}
