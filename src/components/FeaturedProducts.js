import { Row, Col } from "react-bootstrap";
import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";

export default function FeaturedProducts() {
    const [featured, setFeatured] = useState([]);

    useEffect(() => {
        fetch(`${process.env.REACT_APP_API_BASE_URL}products/`)
            .then((res) => res.json())
            .then((data) => {
                // Only include active products
                const activeProducts = data.filter(
                    (product) => product.isActive
                );

                // Randomize and take 5
                const shuffled = [...activeProducts].sort(
                    () => 0.5 - Math.random()
                );
                setFeatured(shuffled.slice(0, 5));
            });
    }, []);

    return (
        <div className="my-5 px-3">
            <h2 className="text-center mb-4">Featured Products</h2>
            <Row className="justify-content-center g-4">
                {featured.map((product) => (
                    <Col key={product._id} xs="12" sm="6" md="4" lg="3" xl="2">
                        <ProductCard productProp={product} />
                    </Col>
                ))}
            </Row>
        </div>
    );
}
