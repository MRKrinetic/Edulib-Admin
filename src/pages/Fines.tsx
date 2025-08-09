
import { useState, useEffect } from "react";
import { Search, Filter, Check, CreditCard, Receipt, User, DollarSign, CalendarClock } from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import BASE_URL from "@/config";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// Define interface for fine data
interface Fine {
  id: number;
  user: string;
  userId: number;
  book: string;
  bookId: number;
  amount: number;
  reason: string;
  date: string;
  status: string;
  paidDate?: string;
  waivedDate?: string;
  waivedReason?: string;
}

const Fines = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedFine, setSelectedFine] = useState<Fine | null>(null);
  const [fines, setFines] = useState<Fine[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch fines data from API
  useEffect(() => {
    const fetchFines = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${BASE_URL}/borrowings`);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const borrowings = await response.json();
        
        // Filter borrowings with fineAmount > 0
        const borrowingsWithFines = borrowings.filter((borrowing: any) => 
          borrowing.fineAmount && borrowing.fineAmount > 0
        );
        
        // Transform data to match our interface
        const formattedFines: Fine[] = borrowingsWithFines.map((borrowing: any) => ({
          id: borrowing.id,
          user: borrowing.user ? `${borrowing.user.firstName} ${borrowing.user.lastName}` : 'Unknown User',
          userId: borrowing.user?.id || 0,
          book: borrowing.book?.title || 'Unknown Book',
          bookId: borrowing.book?.id || 0,
          amount: borrowing.fineAmount || 0,
          reason: borrowing.fineReason || "Late return",
          date: new Date(borrowing.dueDate || borrowing.borrowDate).toLocaleDateString(),
          status: borrowing.fineStatus || "PENDING",
          paidDate: borrowing.finePaidDate ? new Date(borrowing.finePaidDate).toLocaleDateString() : undefined,
          waivedDate: borrowing.fineWaivedDate ? new Date(borrowing.fineWaivedDate).toLocaleDateString() : undefined,
          waivedReason: borrowing.fineWaivedReason
        }));
        
        setFines(formattedFines);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch borrowings with fines:", err);
        setError("Failed to load fines data");
      } finally {
        setLoading(false);
      }
    };
    
    fetchFines();
  }, []);

  const filteredFines = fines.filter(fine => {
    // Apply search filter
    const matchesSearch = fine.user.toLowerCase().includes(searchTerm.toLowerCase()) || 
      fine.book.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Apply status filter if active
    const matchesStatus = filterStatus === null || fine.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const totalPendingFines = fines
    .filter(fine => fine.status === "PENDING")
    .reduce((sum, fine) => sum + fine.amount, 0)
    .toFixed(2);

  const totalCollectedFines = fines
    .filter(fine => fine.status === "PAID")
    .reduce((sum, fine) => sum + fine.amount, 0)
    .toFixed(2);

  const handlePayFine = (fine: Fine) => {
    setSelectedFine(fine);
    setIsPaymentDialogOpen(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedFine) return;
    
    try {
      const response = await fetch(`${BASE_URL}/fines/${selectedFine.id}/pay`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          paymentMethod: 'CASH', // or CREDIT_CARD based on selection
          paymentDate: new Date().toISOString()
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      // Update local state
      setFines(fines.map(fine => 
        fine.id === selectedFine.id 
          ? { ...fine, status: "PAID", paidDate: new Date().toLocaleDateString() } 
          : fine
      ));
      
      setIsPaymentDialogOpen(false);
      toast.success(`Payment of $${selectedFine.amount.toFixed(2)} processed successfully.`);
    } catch (err) {
      console.error("Failed to process payment:", err);
      toast.error("Failed to process payment. Please try again.");
    }
  };

  const handleWaiveFine = async (id: number) => {
    try {
      const response = await fetch(`${BASE_URL}/fines/${id}/waive`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          waivedReason: "Administrative decision",
          waivedDate: new Date().toISOString()
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      // Update local state
      setFines(fines.map(fine => 
        fine.id === id 
          ? { ...fine, status: "WAIVED", waivedDate: new Date().toLocaleDateString(), waivedReason: "Administrative decision" } 
          : fine
      ));
      
      toast.success("Fine has been waived successfully.");
    } catch (err) {
      console.error("Failed to waive fine:", err);
      toast.error("Failed to waive fine. Please try again.");
    }
  };

  return (
    <PageLayout title="Fine Management" subtitle="Track and collect library fines">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center mb-4">
                <DollarSign className="h-6 w-6 text-edulib-500" />
              </div>
              <h3 className="text-2xl font-bold">₹{totalPendingFines}</h3>
              <p className="text-muted-foreground">Pending Fines</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                <Receipt className="h-6 w-6 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold">₹{totalCollectedFines}</h3>
              <p className="text-muted-foreground">Collected This Month</p>
            </div>
          </CardContent>
        </Card>
        
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center">
              <div className="h-12 w-12 bg-amber-500/10 rounded-full flex items-center justify-center mb-4">
                <User className="h-6 w-6 text-amber-500" />
              </div>
              <h3 className="text-2xl font-bold">{fines.filter(fine => fine.status === "PENDING").length}</h3>
              <p className="text-muted-foreground">Users with Fines</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="neo-card mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search fines..."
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
                  <DropdownMenuItem onClick={() => setFilterStatus("PENDING")}>
                    Pending
                    {filterStatus === "PENDING" && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("PAID")}>
                    Paid
                    {filterStatus === "PAID" && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("WAIVED")}>
                    Waived
                    {filterStatus === "WAIVED" && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Book</TableHead>
                  <TableHead className="hidden md:table-cell">Reason</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead className="hidden md:table-cell">Amount</TableHead>
                  <TableHead className="hidden md:table-cell">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      Loading fines data...
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-red-500">
                      {error}
                    </TableCell>
                  </TableRow>
                ) : filteredFines.length > 0 ? (
                  filteredFines.map((fine) => (
                    <TableRow key={fine.id}>
                      <TableCell className="font-medium">{fine.user}</TableCell>
                      <TableCell>{fine.book}</TableCell>
                      <TableCell className="hidden md:table-cell">{fine.reason}</TableCell>
                      <TableCell className="hidden md:table-cell">{fine.date}</TableCell>
                      <TableCell className="hidden md:table-cell">${fine.amount.toFixed(2)}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge 
                          variant={
                            fine.status === "PENDING" ? "default" : 
                            fine.status === "PAID" ? "outline" : 
                            "secondary"
                          }
                        >
                          {fine.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {fine.status === "PENDING" ? (
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handlePayFine(fine)}
                            >
                              <CreditCard className="h-4 w-4 mr-2" />
                              Pay
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleWaiveFine(fine.id)}
                            >
                              Waive
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <CalendarClock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {fine.paidDate ? `Paid on ${fine.paidDate}` : 
                               fine.waivedDate ? `Waived on ${fine.waivedDate}` : 
                               fine.status}
                            </span>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      No fines found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Payment</DialogTitle>
            <DialogDescription>
              Collect payment for the selected fine.
            </DialogDescription>
          </DialogHeader>
          {selectedFine && (
            <div className="py-4">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">User</p>
                  <p className="font-medium">{selectedFine.user}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Book</p>
                  <p>{selectedFine.book}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Reason</p>
                  <p>{selectedFine.reason}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p>{selectedFine.date}</p>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-lg font-medium">Amount Due:</p>
                  <p className="text-xl font-bold">${selectedFine.amount.toFixed(2)}</p>
                </div>
                
                <div className="flex flex-col space-y-2">
                  <Button variant="outline" className="justify-start">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Credit Card
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Cash
                  </Button>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmPayment}>
              Confirm Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
};

export default Fines;
