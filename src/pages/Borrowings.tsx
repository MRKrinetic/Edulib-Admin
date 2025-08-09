
import { useState, useEffect } from "react";
import { Search, Clock, Filter, Check, RotateCcw, AlertCircle } from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import  BASE_URL  from "@/config";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

// Define interfaces for the API data
interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
}

interface Borrowing {
  id: number;
  book: Book;
  user: User;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
  fineAmount: number | null;
  finePaid: boolean;
  overdue: boolean;
}

const API_BASE_URL = BASE_URL; // Replace with your API base URL;

const Borrowings = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch borrowings from API
  useEffect(() => {
    const fetchBorrowings = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/borrowings`);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const data = await response.json();
        setBorrowings(data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch borrowings:", err);
        setError("Failed to load borrowings. Please try again later.");
        setBorrowings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBorrowings();
  }, []);

  // Format date to MM/DD/YYYY
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric'
    });
  };

  const filteredBorrowings = borrowings.filter(borrowing => {
    // Apply search filter
    const matchesSearch = 
      borrowing.book.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      `${borrowing.user.firstName} ${borrowing.user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Apply status filter if active
    const matchesStatus = filterStatus === null || borrowing.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const handleReturn = async (id: number) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/borrowings/${id}/return`, {
        method: 'PUT',
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const updatedBorrowing = await response.json();
      
      // Update local state
      setBorrowings(borrowings.map(borrowing => 
        borrowing.id === id ? updatedBorrowing : borrowing
      ));
      
      setError(null);
    } catch (err) {
      console.error("Failed to return book:", err);
      setError("Failed to return book. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRenew = async (id: number) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/borrowings/${id}/renew`, {
        method: 'PUT',
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const updatedBorrowing = await response.json();
      
      // Update local state
      setBorrowings(borrowings.map(borrowing => 
        borrowing.id === id ? updatedBorrowing : borrowing
      ));
      
      setError(null);
    } catch (err) {
      console.error("Failed to renew book:", err);
      setError("Failed to renew book. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout title="Borrowing Management" subtitle="Track borrowed books and manage returns">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <Card className="neo-card mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search borrowings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="flex gap-2">
                    <Filter className="h-4 w-4" />
                    <span>Filter</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setFilterStatus(null)}>
                    All
                    {filterStatus === null && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("ACTIVE")}>
                    Active
                    {filterStatus === "ACTIVE" && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("OVERDUE")}>
                    Overdue
                    {filterStatus === "OVERDUE" && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("RETURNED")}>
                    Returned
                    {filterStatus === "RETURNED" && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-edulib-500"></div>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Book</TableHead>
                    <TableHead>Borrower</TableHead>
                    <TableHead className="hidden md:table-cell">Borrowed On</TableHead>
                    <TableHead className="hidden md:table-cell">Due Date</TableHead>
                    <TableHead className="hidden md:table-cell">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBorrowings.length > 0 ? (
                    filteredBorrowings.map((borrowing) => (
                      <TableRow key={borrowing.id}>
                        <TableCell className="font-medium">{borrowing.book.title}</TableCell>
                        <TableCell>{`${borrowing.user.firstName} ${borrowing.user.lastName}`}</TableCell>
                        <TableCell className="hidden md:table-cell">{formatDate(borrowing.borrowDate)}</TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            {formatDate(borrowing.dueDate)}
                            {borrowing.overdue && (
                              <AlertCircle className="h-4 w-4 text-red-500" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <Badge 
                            variant={
                              borrowing.status === "ACTIVE" ? "default" : 
                              borrowing.status === "OVERDUE" ? "destructive" : 
                              "secondary"
                            }
                          >
                            {borrowing.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {borrowing.status !== "RETURNED" ? (
                            <div className="flex justify-end gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => handleReturn(borrowing.id)}
                              >
                                Return
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleRenew(borrowing.id)}
                              >
                                <RotateCcw className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-end gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                {borrowing.returnDate ? `Returned on ${formatDate(borrowing.returnDate)}` : 'Returned'}
                              </span>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        No borrowings found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center mb-4">
                <Check className="h-6 w-6 text-edulib-500" />
              </div>
              <h3 className="text-2xl font-bold">{borrowings.filter(b => b.status === "ACTIVE").length}</h3>
              <p className="text-muted-foreground">Active Borrowings</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-6 w-6 text-red-500" />
              </div>
              <h3 className="text-2xl font-bold">{borrowings.filter(b => b.status === "OVERDUE").length}</h3>
              <p className="text-muted-foreground">Overdue Books</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                <RotateCcw className="h-6 w-6 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold">{borrowings.filter(b => b.status === "RETURNED").length}</h3>
              <p className="text-muted-foreground">Returned This Week</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
};

export default Borrowings;
