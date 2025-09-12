import React, { useState } from "react";

const UpdateProfile = () => {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        mobileNo: "",
    });

    const [status, setStatus] = useState({
        loading: false,
        message: "",
        error: false,
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ loading: true, message: "", error: false });

        const token = localStorage.getItem("token");
        if (!token) {
            setStatus({
                loading: false,
                message: "Authentication token not found.",
                error: true,
            });
            return;
        }

        try {
            const response = await fetch(
                `${process.env.REACT_APP_API_BASE_URL}users/profile`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(formData),
                }
            );

            if (response.ok) {
                setStatus({
                    loading: false,
                    message: "Profile updated successfully.",
                    error: false,
                });
            } else {
                const errorData = await response.json();
                setStatus({
                    loading: false,
                    message: errorData.message || "Update failed.",
                    error: true,
                });
            }
        } catch (error) {
            setStatus({
                loading: false,
                message: "An error occurred while updating the profile.",
                error: true,
            });
        }
    };

    return (
        <div className="container mt-5">
            <h2>Update Profile</h2>
            {status.message && (
                <div
                    className={`alert ${
                        status.error ? "alert-danger" : "alert-success"
                    }`}
                    role="alert"
                >
                    {status.message}
                </div>
            )}
            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label htmlFor="firstName" className="form-label">
                        First Name
                    </label>
                    <input
                        type="text"
                        className="form-control"
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label htmlFor="lastName" className="form-label">
                        Last Name
                    </label>
                    <input
                        type="text"
                        className="form-control"
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label htmlFor="mobileNo" className="form-label">
                        Mobile Number
                    </label>
                    <input
                        type="tel"
                        className="form-control"
                        id="mobileNo"
                        name="mobileNo"
                        value={formData.mobileNo}
                        onChange={handleChange}
                        required
                    />
                </div>
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={status.loading}
                >
                    {status.loading ? "Updating..." : "Update Profile"}
                </button>
            </form>
        </div>
    );
};

export default UpdateProfile;
