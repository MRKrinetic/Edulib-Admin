
import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import BASE_URL from "@/config";
const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center glass-card p-12 rounded-xl backdrop-blur-lg">
        <h1 className="text-7xl font-bold mb-4 bg-gradient-to-r from-edulib-400 to-purple-400 text-transparent bg-clip-text">404</h1>
        <p className="text-xl text-foreground mb-8">Oops! The page you're looking for doesn't exist.</p>
        <Link to="/">
          <Button className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
