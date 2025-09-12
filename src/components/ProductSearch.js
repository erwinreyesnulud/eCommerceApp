// Improved ProductSearch.js
import React, { useState } from "react";
import { Container, Form, Button, Row, Col, Alert } from "react-bootstrap";
import ProductCard from "../components/ProductCard";
import { Notyf } from "notyf";
import "notyf/notyf.min.css";

const ProductSearch = () => {
    const notyf = new Notyf();
    const [searchQuery, setSearchQuery] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [error, setError] = useState("");

    const handleSearch = async (e) => {
        e.preventDefault();
        setError("");

        if (
            minPrice &&
            maxPrice &&
            parseFloat(minPrice) > parseFloat(maxPrice)
        ) {
            setError("Minimum price cannot be greater than maximum price");
            return;
        }

        try {
            let response;

            if (searchQuery && !minPrice && !maxPrice) {
                response = await fetch(
                    `${process.env.REACT_APP_API_BASE_URL}products/search-by-name`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${localStorage.getItem(
                                "token"
                            )}`,
                        },
                        body: JSON.stringify({ name: searchQuery }),
                    }
                );
            } else if (!searchQuery && (minPrice || maxPrice)) {
                response = await fetch(
                    `${process.env.REACT_APP_API_BASE_URL}products/search-by-price`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${localStorage.getItem(
                                "token"
                            )}`,
                        },
                        body: JSON.stringify({
                            minPrice: minPrice
                                ? parseFloat(minPrice)
                                : undefined,
                            maxPrice: maxPrice
                                ? parseFloat(maxPrice)
                                : undefined,
                        }),
                    }
                );
            } else if (searchQuery && (minPrice || maxPrice)) {
                const nameResponse = await fetch(
                    `${process.env.REACT_APP_API_BASE_URL}products/search-by-name`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${localStorage.getItem(
                                "token"
                            )}`,
                        },
                        body: JSON.stringify({ name: searchQuery }),
                    }
                );

                const nameData = await nameResponse.json();
                const products = nameData.products || nameData;

                const filtered = products.filter((product) => {
                    const price = product.price;
                    return (
                        (!minPrice || price >= parseFloat(minPrice)) &&
                        (!maxPrice || price <= parseFloat(maxPrice))
                    );
                });

                setSearchResults(filtered);
                return;
            } else {
                setError("Please enter search criteria");
                return;
            }

            if (!response.ok) throw new Error("Search failed");

            const data = await response.json();
            setSearchResults(data.products || data);

            if ((data.products || data).length === 0) {
                notyf.error("No products found matching your criteria");
            }
        } catch (err) {
            console.error("Search error:", err);
            setError("Product not found.");
        }
    };

    const handleReset = () => {
        setSearchQuery("");
        setMinPrice("");
        setMaxPrice("");
        setSearchResults([]);
        setError("");
    };

    return (
        <Container className="mt-4 px-0 ">
            <Form
                onSubmit={handleSearch}
                className="mb-3 p-4 text-white rounded bg-success"
            >
                <Row className="gy-3 align-items-end">
                    <Col md={6}>
                        <Form.Group controlId="name">
                            <Form.Label className="text-white">
                                Search Product
                            </Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Search by name"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-white text-dark"
                            />
                        </Form.Group>
                    </Col>

                    <Col md={3}>
                        <Form.Group controlId="minPrice">
                            <Form.Label className="text-white">
                                Min Price
                            </Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="e.g. 10"
                                min="0"
                                step="0.01"
                                value={minPrice}
                                onChange={(e) => setMinPrice(e.target.value)}
                                className="bg-white text-dark"
                            />
                        </Form.Group>
                    </Col>

                    <Col md={3}>
                        <Form.Group controlId="maxPrice">
                            <Form.Label className="text-white">
                                Max Price
                            </Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="e.g. 500"
                                min="0"
                                step="0.01"
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(e.target.value)}
                                className="bg-white text-dark"
                            />
                        </Form.Group>
                    </Col>

                    <Col xs={12} className="d-flex justify-content-end gap-2">
                        <Button variant="dark" onClick={handleReset}>
                            Reset
                        </Button>
                        <Button variant="light" type="submit">
                            Search
                        </Button>
                    </Col>
                </Row>

                {error && (
                    <Alert variant="danger" className="mt-3 mb-0">
                        {error}
                    </Alert>
                )}
            </Form>

            <h4 className="mb-3">Search Results</h4>

            {Array.isArray(searchResults) && searchResults.length > 0 ? (
                <div className="py-4 px-4 bg-success border text-white rounded shadow-sm">
                    <Row className="g-3 px-0">
                        {searchResults.map((product, index) => (
                            <Col key={index} xs={6} md={4} lg={3}>
                                <ProductCard
                                    key={product._id}
                                    productProp={product}
                                />
                            </Col>
                        ))}
                    </Row>
                </div>
            ) : (
                <div className="d-flex text-center py-5 bg-light border  align-items-center justify-content-center rounded">
                    <p className="text-muted my-0 ">
                        {searchQuery || minPrice || maxPrice
                            ? "No products match your search criteria"
                            : "Enter search criteria to find products"}
                    </p>
                </div>
            )}
        </Container>
    );
};

export default ProductSearch;
