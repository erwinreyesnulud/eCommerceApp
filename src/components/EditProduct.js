import { useState, useEffect } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import { Notyf } from "notyf"; // <<

export default function EditProduct({ product }) {
    const notyf = new Notyf(); // <<

    const [show, setShow] = useState(false);

    const [name, setName] = useState(product.name);
    const [description, setDescription] = useState(product.description);
    const [price, setPrice] = useState(product.price);

    // useEffect(() => {
    // 	console.log(name, description, price);
    // }, [name, description, price]);

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    function editProduct(event) {
        // preventDefault - prevents default behaviour
        // in submission event - the default behaviour is redirection after submission, which causes incomplete process / interruption (not reading other tasks after submission because of auto redirection)
        event.preventDefault();

        fetch(
            `${process.env.REACT_APP_API_BASE_URL}products/${product._id}/update`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    name: name,
                    description: description,
                    price: price,
                }),
            }
        )
            .then((res) => res.json())
            .then((data) => {
                // console.log(data);

                if (data.success === true) {
                    notyf.success("Product updated successfully");
                    window.location.reload();
                } else {
                    notyf.error("Something went wrong");
                    window.location.reload();
                }
            });
    }

    return (
        <>
            <Button variant="primary" onClick={handleShow}>
                Edit
            </Button>

            <Modal show={show} onHide={handleClose}>
                <Form onSubmit={(event) => editProduct(event)}>
                    <Modal.Header closeButton>
                        <Modal.Title>Edit Product</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form.Group
                            className="mb-3"
                            controlId="exampleForm.ControlInput1"
                        >
                            <Form.Label>Name</Form.Label>
                            <Form.Control
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group
                            className="mb-3"
                            controlId="exampleForm.ControlTextarea2"
                        >
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group
                            className="mb-3"
                            controlId="exampleForm.ControlTextarea3"
                        >
                            <Form.Label>Price</Form.Label>
                            <Form.Control
                                type="number"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                            />
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleClose}>
                            Close
                        </Button>
                        <Button variant="primary" type="submit">
                            Save Changes
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
}
