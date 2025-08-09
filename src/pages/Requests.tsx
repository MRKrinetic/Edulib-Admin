import { useState, useEffect } from "react";
import { Check, X, RefreshCw, Trash2 } from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import BASE_URL from "@/config";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface BookRequest {
  id: number;
  studentId: string;
  isbn: string;
  requestDate: string;
  status: string;
  bookTitle?: string;
  studentName?: string;
}

const API_BASE_URL = BASE_URL;

const Requests = () => {
  const [requests, setRequests] = useState<BookRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingIds, setProcessingIds] = useState<number[]>([]);
  const [studentToDelete, setStudentToDelete] = useState<string | null>(null);
  const [processingStudentId, setProcessingStudentId] = useState<boolean>(false);

  // Fetch requests from API
  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/requests`);
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Fetch additional book and student details if needed
      const enhancedRequests = await Promise.all(data.map(async (request: BookRequest) => {
        try {
          // Get book details by ISBN
          const bookResponse = await fetch(`${API_BASE_URL}/books/isbn/${request.isbn}`);
          if (bookResponse.ok) {
            const bookData = await bookResponse.json();
            request.bookTitle = bookData.title;
          }
          
          // Get student details by ID
          const studentResponse = await fetch(`${API_BASE_URL}/users/student/${request.studentId}`);
          if (studentResponse.ok) {
            const studentData = await studentResponse.json();
            request.studentName = `${studentData.firstName} ${studentData.lastName}`;
          }
        } catch (err) {
          console.error("Error fetching details:", err);
        }
        return request;
      }));
      
      setRequests(enhancedRequests);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch requests:", err);
      setError("Failed to load book requests. Please try again later.");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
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

  const handleAccept = async (request: BookRequest) => {
    try {
      setProcessingIds(prev => [...prev, request.id]);
      
      // First, get the book ID from ISBN
      const bookResponse = await fetch(`${API_BASE_URL}/books/isbn/${request.isbn}`);
      if (!bookResponse.ok) {
        throw new Error(`Error finding book: ${bookResponse.status}`);
      }
      const bookData = await bookResponse.json();
      
      // Get user ID from student ID
      const userResponse = await fetch(`${API_BASE_URL}/users/student/${request.studentId}`);
      if (!userResponse.ok) {
        throw new Error(`Error finding user: ${userResponse.status}`);
      }
      const userData = await userResponse.json();
      
      console.log("Creating borrowing with:", {
        userId: userData.id,
        bookId: bookData.id,
        studentId: request.studentId,
        isbn: request.isbn
      });
      
      // Create borrowing record
      const borrowResponse = await fetch(`${API_BASE_URL}/borrowings/borrow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: userData.id,
          bookId: bookData.id
        })
      });
      
      if (!borrowResponse.ok) {
        const errorText = await borrowResponse.text();
        throw new Error(`Error creating borrowing (${borrowResponse.status}): ${errorText}`);
      }
      
      // Delete the request
      const deleteResponse = await fetch(`${API_BASE_URL}/requests/${request.id}`, {
        method: 'DELETE'
      });
      
      if (!deleteResponse.ok) {
        throw new Error(`Error deleting request: ${deleteResponse.status}`);
      }
      
      // Update local state
      setRequests(requests.filter(req => req.id !== request.id));
      toast({
        title: "Request Accepted",
        description: `Book "${request.bookTitle || request.isbn}" has been borrowed to ${request.studentName || request.studentId}.`,
      });
    } catch (err) {
      console.error("Failed to process request:", err);
      toast({
        title: "Failed to Process Request",
        description: err.message || "An error occurred while processing the request.",
        variant: "destructive"
      });
    } finally {
      setProcessingIds(prev => prev.filter(id => id !== request.id));
    }
  };

  const handleReject = async (request: BookRequest) => {
    try {
      setProcessingIds(prev => [...prev, request.id]);
      
      // Delete the request
      const deleteResponse = await fetch(`${API_BASE_URL}/requests/${request.id}`, {
        method: 'DELETE'
      });
      
      if (!deleteResponse.ok) {
        throw new Error(`Error: ${deleteResponse.status}`);
      }
      
      // Update local state
      setRequests(requests.filter(req => req.id !== request.id));
      toast({
        title: "Request Rejected",
        description: `Book request for "${request.bookTitle || request.isbn}" has been rejected.`,
      });
    } catch (err) {
      console.error("Failed to reject request:", err);
      toast({
        title: "Failed to Reject Request",
        description: "An error occurred while rejecting the request.",
        variant: "destructive"
      });
    } finally {
      setProcessingIds(prev => prev.filter(id => id !== request.id));
    }
  };

  // Handle deleting all requests for a student
  const handleDeleteStudentRequests = async (studentId: string) => {
    try {
      setProcessingStudentId(true);
      
      // Delete all requests for this student
      const deleteResponse = await fetch(`${API_BASE_URL}/requests/student/${studentId}`, {
        method: 'DELETE'
      });
      
      if (!deleteResponse.ok) {
        throw new Error(`Error: ${deleteResponse.status}`);
      }
      
      // Update local state - remove all requests for this student
      setRequests(requests.filter(req => req.studentId !== studentId));
      
      toast({
        title: "Requests Deleted",
        description: `All book requests for student ${studentId} have been deleted.`,
      });
    } catch (err) {
      console.error("Failed to delete student requests:", err);
      toast({
        title: "Failed to Delete Requests",
        description: "An error occurred while deleting the student's requests.",
        variant: "destructive"
      });
    } finally {
      setProcessingStudentId(false);
      setStudentToDelete(null);
    }
  };

  // Group requests by student ID
  const studentGroups = requests.reduce((groups, request) => {
    if (!groups[request.studentId]) {
      groups[request.studentId] = {
        studentId: request.studentId,
        studentName: request.studentName || 'Unknown',
        count: 0,
        requests: []
      };
    }
    groups[request.studentId].count++;
    groups[request.studentId].requests.push(request);
    return groups;
  }, {} as Record<string, { studentId: string; studentName: string; count: number; requests: BookRequest[] }>);

  return (
    <PageLayout title="Book Requests" subtitle="Manage student book borrowing requests">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <Card className="neo-card mb-6">
        <CardContent className="pt-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium">Pending Requests</h3>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchRequests}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
          
          {/* Existing table code */}
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-8 border rounded-md bg-muted/20">
              <p className="text-muted-foreground">No pending book requests found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                {/* Existing table header and body */}
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Book</TableHead>
                    <TableHead>Request Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((request) => (
                    <TableRow key={request.id}>
                      {/* Existing table cells */}
                      <TableCell>
                        <div className="font-medium">{request.studentName || 'Unknown'}</div>
                        <div className="text-sm text-muted-foreground">{request.studentId}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{request.bookTitle || 'Unknown'}</div>
                        <div className="text-sm text-muted-foreground">ISBN: {request.isbn}</div>
                      </TableCell>
                      <TableCell>{request.requestDate ? formatDate(request.requestDate) : 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                          {request.status || 'PENDING'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-green-50 text-green-600 border-green-200 hover:bg-green-100"
                            onClick={() => handleAccept(request)}
                            disabled={processingIds.includes(request.id)}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Accept
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                            onClick={() => handleReject(request)}
                            disabled={processingIds.includes(request.id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Confirmation dialog for deleting all student requests */}
      <AlertDialog open={!!studentToDelete} onOpenChange={(open) => !open && setStudentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete All Requests</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete all pending requests for student {studentToDelete}? 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={processingStudentId}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => studentToDelete && handleDeleteStudentRequests(studentToDelete)}
              disabled={processingStudentId}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {processingStudentId ? 'Deleting...' : 'Delete All'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageLayout>
  );
};

export default Requests;