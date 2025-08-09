import { useState } from "react";
import { Bell, User, ChevronDown, LogOut, Settings, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Navbar() {
  const isMobile = useIsMobile();
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "book_request",
      message: "John Doe requested 'The Great Gatsby'",
      time: "5 min ago",
      read: false,
    },
    {
      id: 2,
      type: "overdue",
      message: "3 books are overdue today",
      time: "1 hour ago",
      read: false,
    },
    {
      id: 3,
      type: "fine",
      message: "New fines collected: $25",
      time: "3 hours ago",
      read: true,
    },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;
  
  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const navLinks = [
    { name: "Dashboard", path: "/" },
    { name: "Users", path: "/users" },
    { name: "Books", path: "/books" },
    { name: "Borrowings", path: "/borrowings" },
    { name: "Fines", path: "/fines" },
    { name: "Reports", path: "/reports" },
    { name: "Requests", path: "/requests" }
  ];

  return (
    <nav className="glass-blur py-4 px-6 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-10">
        <Link to="/" className="flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-edulib-500" />
          <span className="text-2xl font-bold bg-gradient-to-r from-edulib-400 to-purple-400 text-transparent bg-clip-text">
            EduLib
          </span>
        </Link>
        
        <div className="hidden md:flex items-center space-x-6">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
          

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative flex items-center gap-2">
              <User className="h-5 w-5" />
              <span>Admin</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
           
           
            {isMobile && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Navigation</DropdownMenuLabel>
                {navLinks.map((link) => (
                  <Link key={link.path} to={link.path}>
                    <DropdownMenuItem>
                      {link.name}
                    </DropdownMenuItem>
                  </Link>
                ))}
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
