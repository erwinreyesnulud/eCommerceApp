import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import { Container, Row, Col } from "react-bootstrap";
import ProductSearch from "./ProductSearch";

export default function UserView() {
    const [products, setProducts] = useState([]);

    useEffect(() => {
        fetch(`${process.env.REACT_APP_API_BASE_URL}products`)
            .then((res) => res.json())
            .then((data) => {
                const activeProducts = data.filter(
                    (product) => product.isActive
                );
                setProducts(activeProducts);
            })
            .catch((err) => {
                console.error("Failed to fetch products:", err);
            });
    }, []);

    return (
        <>
            <ProductSearch />
            <Container className="mt-4 px-0">
                <Row className="g-2">
                    {products.map((product, index) => (
                        <Col
                            key={product._id}
                            xs={12}
                            sm={6}
                            md={4}
                            lg={3}
                            className="my-3 d-flex justify-content-center"
                        >
                            <ProductCard productProp={product} />
                        </Col>
                    ))}
                </Row>
            </Container>
        </>
    );
}
