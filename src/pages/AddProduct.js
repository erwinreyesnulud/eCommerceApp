import { useContext, useState } from "react";
import { Button, Form } from "react-bootstrap";
import { Navigate } from "react-router-dom";

import UserContext from "../context/UserContext";

import { Notyf } from "notyf";

export default function AddProduct() {
    const notyf = new Notyf();

    const { user } = useContext(UserContext);

    //input states
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");

    function createProduct(e) {
        //prevent submit event's default behavior
        e.preventDefault();

        let token = localStorage.getItem("token");
        console.log(token);

        fetch(`${process.env.REACT_APP_API_BASE_URL}products/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                name: name,
                description: description,
                price: price,
            }),
        })
            .then((res) => res.json())
            .then((data) => {
                //data is the response of the api/server after it's been process as JS object through our res.json() method.
                console.log(data);

                if (data.message === "Product already exists") {
                    notyf.error("Error: Product already exists.");
                } else if (data.success === true) {
                    setName("");
                    setDescription("");
                    setPrice(0);

                    notyf.success("Product added successfully");
                } else {
                    notyf.error("Error: Something Went Wrong.");
                }
            });
    }

    return user.isAdmin === true ? (
        <div className="d-flex justify-content-center align-items-center mt-5">
            <div className="w-100" style={{ maxWidth: "500px" }}>
                <Form
                    onSubmit={(e) => createProduct(e)}
                    className="d-flex flex-column align-items-center justify-content-center rounded p-4 gap-2"
                    style={{
                        borderStyle: "solid",
                        borderColor: "#198754", // Bootstrap's success green
                        borderWidth: "2px",
                        borderRadius: "0.5rem", // matches Bootstrap's `rounded`
                    }}
                >
                    <h1 className="mb-5 text-center">Add Product</h1>

                    <Form.Group className="w-100">
                        <Form.Label>Name:</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Enter Name"
                            required
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                            }}
                        />
                    </Form.Group>
                    <Form.Group className="w-100">
                        <Form.Label>Description:</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="Enter Description"
                            required
                            value={description}
                            onChange={(e) => {
                                setDescription(e.target.value);
                            }}
                        />
                    </Form.Group>
                    <Form.Group className="w-100">
                        <Form.Label>Price:</Form.Label>
                        <Form.Control
                            type="number"
                            placeholder="Enter Price"
                            required
                            value={price}
                            onChange={(e) => {
                                setPrice(e.target.value);
                            }}
                        />
                    </Form.Group>
                    <Button variant="primary" type="submit" className="mt-4">
                        Submit
                    </Button>
                </Form>
            </div>
        </div>
    ) : (
        <Navigate to="/products" />
    );
}
