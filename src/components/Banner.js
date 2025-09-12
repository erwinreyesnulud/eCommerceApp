import { Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";

export default function Banner({ data }) {
    const { title, content, destination, buttonLabel } = data;

    return (
        <Row className="mt-4">
            <Col>
                <h1>{title}</h1>
                <p>{content}</p>
                {buttonLabel && (
                    <Link
                        to={destination}
                        className="btn border border-success text-success"
                    >
                        {buttonLabel}
                    </Link>
                )}
            </Col>
        </Row>
    );
}
