import { useState, useEffect } from "react";
import { Table, Button } from "react-bootstrap";
import EditProduct from "./EditProduct";
import { Notyf } from "notyf";
import "notyf/notyf.min.css";
import Swal from "sweetalert2";

export default function AdminView() {
    const [products, setProducts] = useState([]);
    const notyf = new Notyf();

    const fetchData = () => {
        const token = localStorage.getItem("token");

        fetch(`${process.env.REACT_APP_API_BASE_URL}products/all`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then((res) => res.json())
            .then((data) => {
                const productRows = data.map((product) => (
                    <tr key={product._id}>
                        <td>{product._id}</td>
                        <td>{product.name}</td>
                        <td>{product.description}</td>
                        <td>{product.price}</td>
                        <td
                            className={
                                product.isActive
                                    ? "text-success"
                                    : "text-danger"
                            }
                        >
                            {product.isActive ? "Available" : "Unavailable"}
                        </td>

                        <td>
                            <Button
                                variant={
                                    product.isActive ? "secondary" : "success"
                                }
                                onClick={() =>
                                    toggleProductStatus(
                                        product._id,
                                        product.isActive
                                    )
                                }
                            >
                                {product.isActive ? "Deactivate" : "Activate"}
                            </Button>
                        </td>
                        <td>
                            <EditProduct
                                product={product}
                                fetchData={fetchData}
                            />
                        </td>
                        <td>
                            <Button
                                variant={"danger"}
                                onClick={() => deleteProduct(product._id)}
                            >
                                Delete
                            </Button>
                        </td>
                    </tr>
                ));
                setProducts(productRows);
            })
            .catch((err) => {
                console.error("Failed to fetch products:", err);
            });
    };

    const deleteProduct = (productId) => {
        Swal.fire({
            text: "Are you sure you want to delete this product?",
            showCancelButton: true,
            confirmButtonText: "Delete",
            customClass: {
                confirmButton: "btn btn-danger me-2",
                cancelButton: "btn btn-outline-secondary",
            },
            buttonsStyling: false, // Required to apply Bootstrap styles
        }).then((result) => {
            if (result.isConfirmed) {
                const token = localStorage.getItem("token");
                fetch(
                    `${process.env.REACT_APP_API_BASE_URL}products/${productId}`,
                    {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    }
                )
                    .then((res) => res.json())
                    .then((data) => {
                        if (data.success || data.message?.includes("deleted")) {
                            notyf.success(data.message);
                            fetchData(); // refresh list
                        } else {
                            notyf.error(data.message || "Operation failed");
                        }
                    })
                    .catch(() => {
                        notyf.error("Server error");
                    });
            }
        });
    };

    const toggleProductStatus = (productId, isActive) => {
        const token = localStorage.getItem("token");
        const endpoint = isActive ? "archive" : "activate";

        fetch(
            `${process.env.REACT_APP_API_BASE_URL}products/${productId}/${endpoint}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            }
        )
            .then((res) => res.json())
            .then((data) => {
                if (data.success || data.message?.includes("already")) {
                    notyf.success(data.message);
                    fetchData(); // refresh list
                } else {
                    notyf.error(data.message || "Operation failed");
                }
            })
            .catch(() => {
                notyf.error("Server error");
            });
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <>
            <h1 className="text-center my-4">Admin Dashboard</h1>

            <Table striped bordered hover responsive>
                <thead>
                    <tr className="text-center">
                        <th>ID</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Availability</th>
                        <th colSpan="2">Actions</th>
                    </tr>
                </thead>

                <tbody>{products}</tbody>
            </Table>
        </>
    );
}
