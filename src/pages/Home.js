import { useContext, useEffect } from "react";
import Banner from "../components/Banner";
import FeaturedProducts from "../components/FeaturedProducts";
import UserContext from "../context/UserContext";
import { useNavigate } from "react-router-dom";

export default function App() {
    const { user } = useContext(UserContext);
    const navigate = useNavigate();
    const data = {
        title: "PetcareNP",
        content: "Premium Quality Care for your Pets",
        destination: "/products",
        buttonLabel: "Shop now!",
    };

    useEffect(() => {
        if (user?.isAdmin) {
            return navigate("/products");
        }
    }, []);

    return (
        <>
            <Banner data={data} />
            <FeaturedProducts />
        </>
    );
}
