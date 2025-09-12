import { useContext, useEffect, useState } from "react";
import UserContext from "../context/UserContext";
import UserView from "../components/UserView";
import AdminView from "../components/AdminView";

export default function Products() {
    const { user } = useContext(UserContext);
    const [products, setProducts] = useState([]);

    const fetchProducts = () => {
        const url = user?.isAdmin
            ? `${process.env.REACT_APP_API_BASE_URL}products/all`
            : `${process.env.REACT_APP_API_BASE_URL}products`;

        fetch(url, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
        })
            .then((res) => res.json())
            .then((data) => setProducts(data))
            .catch((err) => {
                console.error("Product fetch error:", err);
                setProducts([]);
            });
    };

    useEffect(() => {
        if (user) fetchProducts();
    }, [user]);

    if (!user) {
        return <p>Loading user info...</p>;
    }

    return (
        <>
            {user.isAdmin ? (
                <AdminView products={products} refresh={fetchProducts} />
            ) : (
                <UserView products={products} />
            )}
        </>
    );
}
