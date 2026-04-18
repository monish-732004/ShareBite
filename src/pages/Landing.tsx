import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Users, TrendingDown, Eye, Leaf } from "lucide-react";

const Landing = () => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-card px-6 py-2">
  <div className="flex items-center justify-between h-12">
    <div className="flex items-center gap-2">
      <img src="/download (1).png" alt="ShareBite Logo" className="h-7 w-7" />
      <span className="text-lg font-semibold text-foreground">ShareBite</span>
    </div>
    <Link to="/login">
      <Button size="sm">Login</Button>
    </Link>
  </div>
</header>

      {/* Hero Section */}
      <section className="relative flex-1 flex items-center justify-center px-6 py-20">
        <div className="absolute inset-0 bg-[url('/Boys_Hostel-2048x1364.png')] bg-cover bg-center" />
        <div className="relative text-center max-w-3xl mx-auto space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold text-yellow-500 leading-tight">
            From Surplus to Smiles<br />
          </h1>
          <p className="text-lg text-foreground max-w-xl mx-auto">
            <strong>Ending Hunger, One Donation at a Time.</strong>
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="text-lg px-8">
                Get Started
              </Button>
            </Link>
            <Link to="/register">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Register
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Content */}
            <div className="space-y-8 animate-fade-in">
              <div className="space-y-4">
                <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                  About ShareBite
                </h2>
                <div className="h-1 w-20 bg-green-600 rounded-full"></div>
              </div>
              
              <p className="text-lg text-gray-700 leading-relaxed">
                ShareBite is a platform designed to reduce food wastage by connecting institutions with surplus food to NGOs in need. With the help of volunteers, food is efficiently collected and delivered, ensuring it reaches the right people at the right time.
              </p>
              
              <p className="text-lg text-gray-700 leading-relaxed">
                Our system enables smooth coordination, real-time tracking, and transparent redistribution.
              </p>
              
              <blockquote className="border-l-4 border-green-600 pl-6 py-2">
                <p className="text-xl font-semibold text-green-800 italic">
                  "Turning surplus food into meaningful impact."
                </p>
              </blockquote>
              
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  Reduce food waste
                </li>
                <li className="flex items-center text-gray-700">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  Connect institutions, NGOs, and volunteers
                </li>
                <li className="flex items-center text-gray-700">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  Fast and reliable delivery
                </li>
                <li className="flex items-center text-gray-700">
                  <div className="w-2 h-2 bg-green-600 rounded-full mr-3"></div>
                  Transparent and efficient system
                </li>
              </ul>
            </div>
            
            {/* Right Side - Visual */}
            <div className="relative animate-slide-in">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img 
                  src="/unnamed.png" 
                  alt="Community helping" 
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-green-900/20 to-transparent"></div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-green-200 rounded-full opacity-50 blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-emerald-200 rounded-full opacity-50 blur-xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card px-6 py-6 text-center">
        <p className="text-sm text-muted-foreground">© All Rights Reserved – Monish & Nishchay</p>
      </footer>
    </div>
  );
};

export default Landing;
