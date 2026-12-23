import { useEffect, useState } from "react";
import { Product } from "../data/Product";
import fetchHome from "../randomKids/homeFetcher";
import HeroSection from "../components/HeroSection";
import FeatureCard from "../components/FeatureCard";
import CategoriesSection from "../components/CategoriesSection";
import TopCategorySection from "../components/TopCategorySection";
import "../styles/tailwind.css"
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import HomeLoader from "../components/HomeLoader";

export interface CategoryData {
    categoryId: number;
    categoryName: string;
    products: Product[]
}

export interface HomeData {
    bestSeller: Product[] | [];
    categoriesData: CategoryData[] | []
}

export default function Homepage(){
    const [home, setHome] = useState<HomeData>({bestSeller:[], categoriesData:[]})
    const [loading, setLoading] = useState(true)


    useEffect(() => {
        let cancelled = false;

        const delay = (ms: number) =>
            new Promise(resolve => setTimeout(resolve, ms));

        async function loadHome() {
            const maxAttempts = 4;

            try {
                for (let attempt = 1; attempt <= maxAttempts; attempt++) {

                    if (cancelled) return;

                    try {
                        console.log(`Home API attempt ${attempt}`);

                        const newData: HomeData = await fetchHome();

                        if (cancelled) return;

                        if (newData) {
                            setHome(newData);
                            console.log("Home data loaded successfully");
                            return;
                        }

                    } catch (error) {
                        console.error(`Home API attempt ${attempt} failed:`, error);
                    }

                    if (attempt < maxAttempts) {
                        console.log(`Retrying home API in ${attempt * 2} seconds...`);
                        await delay(attempt * 2000);
                    }
                }

            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadHome();

        return () => {
            cancelled = true;
        };

    }, []);   

    if(loading){
        return(
            <HomeLoader />
        )
    }

    return(
        <>
            <NavBar />
            <main className="page-wrapper mt-0! pt-0!" >
                <HeroSection />
                <div className="container">
                    <section className="features-banner">
                        <FeatureCard h="Free Shipping" p="On orders over $50" iconUrl="/free-delivery_icon.png"/>
                        <FeatureCard h="Secure Checkout" p="On orders over $50" iconUrl="/secure_checkout_icon.png"/>
                        <FeatureCard h="Easy Returns" p="On orders over $50" iconUrl="/easy_returns_icon.png"/>
                        <FeatureCard h="24/7 Support" p="On orders over $50" iconUrl="/24_hours_support_icon.png"/>
                    </section>
                    <CategoriesSection />
                    <TopCategorySection name="Bestsellers" products={home.bestSeller}/>
                    
                    {home.categoriesData.map((cat)=>{
                        return(
                            <TopCategorySection key={cat.categoryId} id={cat.categoryId} name={cat.categoryName} products={cat.products} />
                        )
                    })}
                </div>
            </main>
            <Footer />
        </>

    )
}