import HeroSection from "../Component/HeroSection";
import CategoriesSection from "../Component/CategoriesSection";
import FeaturedEvents from "../Component/FeaturedEvents";
import HowItWorks from "../Component/HowItWorks";
import Testimonials from "../Component/Testimonials";
import ContactSection from "../Component/ContactSection";
import Footer from "../Component/Footer";

const Home = () => {
  return (
    <>
      {/* 1. Hero — full viewport with image slider + stats */}
      <HeroSection />

      {/* 2. Categories — browse by Music, Tech, Sports, etc. */}
      <CategoriesSection />

      {/* 3. Featured Events — live API data with booking modal */}
      <FeaturedEvents />

      {/* 4. How It Works — Browse → Book → Attend */}
      <HowItWorks />

      {/* 5. Testimonials — social proof */}
      <Testimonials />

      {/* 6. Contact & Location */}
      <ContactSection />

      {/* 7. Footer */}
      <Footer />
    </>
  );
};

export default Home;
