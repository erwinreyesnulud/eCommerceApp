import { Form, Button } from "react-bootstrap";
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";

export default function Feedback() {
    // State for form inputs
    const [email, setEmail] = useState("");
    const [feedback, setFeedback] = useState("");

    // State for button activation
    const [isActive, setIsActive] = useState(false);

    // Effect to conditionally enable/disable button
    useEffect(() => {
        if (email !== "" && feedback !== "") {
            setIsActive(true);
        } else {
            setIsActive(false);
        }
    }, [email, feedback]);

    function sendFeedback(e) {
        e.preventDefault();

        fetch(`${process.env.REACT_APP_API_BASE_URL}feedbacks/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email: email,
                feedback: feedback,
            }),
        })
            .then((res) => res.json())
            .then((data) => {
                if (data.message === "Feedback sent successfully") {
                    // Reset form fields
                    setEmail("");
                    setFeedback("");
                    alert(
                        "Thank you for your feedback. We'll get back to you as soon as we can."
                    );
                } else {
                    alert("Something went wrong.");
                }
            })
            .catch((error) => {
                console.error("Error:", error);
                alert("Something went wrong.");
            });
    }

    return (
        <Form onSubmit={(e) => sendFeedback(e)}>
            <h1 className="my-5 text-center">Feedback</h1>

            <Form.Group>
                <Form.Label>Email</Form.Label>
                <Form.Control
                    type="email"
                    placeholder="Enter Email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </Form.Group>

            <Form.Group className="mb-3">
                <Form.Label>Feedback</Form.Label>
                <Form.Control
                    as="textarea"
                    rows={5}
                    placeholder="Let us know what you think."
                    required
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                />
            </Form.Group>

            {isActive ? (
                <Button variant="primary" type="submit" id="submitBtnFeed">
                    Send Feedback
                </Button>
            ) : (
                <Button
                    variant="primary"
                    type="submit"
                    id="submitBtnFeed"
                    disabled
                >
                    Send Feedback
                </Button>
            )}
        </Form>
    );
}
