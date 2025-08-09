
import { useState, useEffect } from "react";
import { PlusCircle, Search, Edit, Trash2, Check, X, Filter, QrCode, BookOpen, Eye } from "lucide-react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock QR Code component for demonstration
// In a real application, use a QR code generation library
const QRCodeDisplay = ({ isbn }: { isbn: string }) => {
  // This would be replaced with a real QR code in a production app
  return (
    <div className="flex flex-col items-center p-4">
      <div className="w-40 h-40 bg-white p-4 rounded-lg">
        <div className="w-full h-full border-2 border-black grid grid-cols-5 grid-rows-5 gap-1">
          {/* Simple pattern to simulate a QR code */}
          {Array.from({ length: 25 }).map((_, i) => (
            <div key={i} className={`${Math.random() > 0.5 ? "bg-black" : "bg-white"}`}></div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm text-center">ISBN: {isbn}</p>
      <p className="text-xs text-muted-foreground mt-1">Scan to see book details</p>
    </div>
  );
};

// Update the Book interface to match the API response
interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationDate: string;
  publisher: string;
  quantity: number;
  category: string;
  description: string;
  availableQuantity: number;
  shelfLocation: string;
  imagePath: string;
  borrowings: Borrowing[];
  available: boolean;
}

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  registrationDate: string;
  userType: string;
  studentId: string | null;
  maxBooksAllowed: number;
  active: boolean;
  totalFinePending: number;
  currentIssuedBooks: number;
}

interface Borrowing {
  id: number;
  user: User;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
  fineAmount: number | null;
  finePaid: boolean;
  overdue: boolean;
}

const Books = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isQrDialogOpen, setIsQrDialogOpen] = useState(false);
  const [qrBook, setQrBook] = useState<Book | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const API_BASE_URL = BASE_URL;

  // Fetch books from API
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        let url = `${API_BASE_URL}/books`;
        
        // Change endpoint based on active tab
        if (activeTab === "available") {
          url = `${API_BASE_URL}/books/available`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const data = await response.json();
        setBooks(data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch books:", err);
        setError("Failed to load books. Please try again later.");
        // Use empty array instead of incompatible sample data
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [activeTab]);

  // Search books from API when search term changes
  useEffect(() => {
    const searchBooks = async () => {
      // Only search if there's a search term and it's at least 3 characters
      if (searchTerm && searchTerm.length >= 3) {
        try {
          setLoading(true);
          const response = await fetch(`${API_BASE_URL}/books/search?keyword=${encodeURIComponent(searchTerm)}`);
          
          if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
          }
          
          const data = await response.json();
          setBooks(data);
        } catch (err) {
          console.error("Failed to search books:", err);
          setError("Failed to search books. Please try again.");
        } finally {
          setLoading(false);
        }
      } else if (searchTerm === "") {
        // If search is cleared, fetch all books again
        const fetchAllBooks = async () => {
          try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/books`);
            
            if (!response.ok) {
              throw new Error(`Error: ${response.status}`);
            }
            
            const data = await response.json();
            setBooks(data);
          } catch (err) {
            console.error("Failed to fetch books:", err);
          } finally {
            setLoading(false);
          }
        };
        
        fetchAllBooks();
      }
    };

    // Debounce search to avoid too many API calls
    const timeoutId = setTimeout(() => {
      searchBooks();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Filter books based on status filter
  // Update filteredBooks to work with the new data structure
  const filteredBooks = books.filter(book => {
    // Apply search filter
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.isbn.includes(searchTerm);
    
    // Apply status filter if active
    const matchesStatus = filterStatus === null || 
      (filterStatus === "Available" && book.available) ||
      (filterStatus === "All Borrowed" && book.availableQuantity < book.quantity);
    
    // Apply tab filter
    const matchesTab = 
      activeTab === "all" || 
      (activeTab === "available" && book.available) ||
      (activeTab === "borrowed" && book.availableQuantity < book.quantity);
    
    return matchesSearch && matchesStatus && matchesTab;
  });

  const handleShowQrCode = (book: Book) => {
    setQrBook(book);
    setIsQrDialogOpen(true);
  };

  const handleEdit = (book: Book) => {
    setEditingBook({ ...book });
  };

  const handleSaveEdit = async () => {
    if (!editingBook) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/books/${editingBook.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingBook),
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      
    
      const updatedBook = await response.json();
      
      // Update local state with the response from the server
      setBooks(books.map(book => book.id === editingBook.id ? updatedBook : book));
      setEditingBook(null);
      setError(null); // Clear any previous errors
    } catch (err) {
      console.error("Failed to update book:", err);
      setError("Failed to update book. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingBook(null);
  };

  const handleDeleteClick = (book: Book) => {
    setSelectedBook(book);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedBook) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/books/${selectedBook.id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      // Update local state
      setBooks(books.filter(book => book.id !== selectedBook.id));
      setIsDeleteDialogOpen(false);
    } catch (err) {
      console.error("Failed to delete book:", err);
      setError("Failed to delete book. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Update handleAddBook to match API requirements
  const handleAddBook = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    // Get form data
    const formData = new FormData(event.currentTarget);
    const newBookData = {
      title: formData.get('title') as string,
      author: formData.get('author') as string,
      isbn: formData.get('isbn') as string,
      publicationDate: formData.get('publicationDate') as string,
      publisher: formData.get('publisher') as string,
      quantity: parseInt(formData.get('quantity') as string),
      category: formData.get('category') as string,
      description: formData.get('description') as string,
      shelfLocation: formData.get('shelfLocation') as string,
    };
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/books`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newBookData),
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const addedBook = await response.json();
      
      // Update local state
      setBooks([...books, addedBook]);
      setIsAddBookOpen(false);
    } catch (err) {
      console.error("Failed to add book:", err);
      setError("Failed to add book. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout title="Book Management" subtitle="Manage library collection">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <Card className="neo-card mb-6">
        <CardContent className="pt-6">
          <Tabs defaultValue="all" onValueChange={setActiveTab} className="mb-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
              <TabsList>
                <TabsTrigger value="all">All Books</TabsTrigger>
                <TabsTrigger value="available">Available</TabsTrigger>
                <TabsTrigger value="borrowed">Borrowed</TabsTrigger>
              </TabsList>
              
              <div className="flex gap-2 w-full md:w-auto">
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search books..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
                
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
                    <DropdownMenuItem onClick={() => setFilterStatus("Available")}>
                      Available
                      {filterStatus === "Available" && <Check className="ml-2 h-4 w-4" />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setFilterStatus("All Borrowed")}>
                      All Borrowed
                      {filterStatus === "All Borrowed" && <Check className="ml-2 h-4 w-4" />}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                
                <Dialog open={isAddBookOpen} onOpenChange={setIsAddBookOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex gap-2">
                      <PlusCircle className="h-4 w-4" />
                      <span>Add Book</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Book</DialogTitle>
                      <DialogDescription>
                        Enter book details to add to the library collection.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddBook}>
                      <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="title" className="text-right">
                            Title
                          </Label>
                          <Input
                            id="title"
                            name="title"
                            placeholder="Book title"
                            className="col-span-3"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="author" className="text-right">
                            Author
                          </Label>
                          <Input
                            id="author"
                            name="author"
                            placeholder="Author name"
                            className="col-span-3"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="isbn" className="text-right">
                            ISBN
                          </Label>
                          <Input
                            id="isbn"
                            name="isbn"
                            placeholder="ISBN number"
                            className="col-span-3"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="publicationDate" className="text-right">
                            Publication Date
                          </Label>
                          <Input
                            id="publicationDate"
                            name="publicationDate"
                            type="date"
                            className="col-span-3"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="publisher" className="text-right">
                            Publisher
                          </Label>
                          <Input
                            id="publisher"
                            name="publisher"
                            placeholder="Publisher name"
                            className="col-span-3"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="category" className="text-right">
                            Category
                          </Label>
                          <Input
                            id="category"
                            name="category"
                            placeholder="Book category"
                            className="col-span-3"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="quantity" className="text-right">
                            Quantity
                          </Label>
                          <Input
                            id="quantity"
                            name="quantity"
                            type="number"
                            min="1"
                            placeholder="Number of copies"
                            className="col-span-3"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="shelfLocation" className="text-right">
                            Shelf Location
                          </Label>
                          <Input
                            id="shelfLocation"
                            name="shelfLocation"
                            placeholder="e.g., A1-01"
                            className="col-span-3"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="description" className="text-right">
                            Description
                          </Label>
                          <Input
                            id="description"
                            name="description"
                            placeholder="Book description"
                            className="col-span-3"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="submit">
                          Add Book
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <TabsContent value="all" className="m-0">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead className="hidden md:table-cell">Author</TableHead>
                      <TableHead className="hidden md:table-cell">ISBN</TableHead>
                      <TableHead className="hidden md:table-cell">Category</TableHead>
                      <TableHead className="hidden md:table-cell">Status</TableHead>
                      <TableHead className="hidden md:table-cell">Available</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          <div className="flex justify-center items-center">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-edulib-500"></div>
                            <span className="ml-2">Loading books...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredBooks.length > 0 ? (
                      filteredBooks.map((book) => (
                        <TableRow key={book.id}>
                          <TableCell className="font-medium">
                            {editingBook?.id === book.id ? (
                              <Input
                                value={editingBook.title}
                                onChange={(e) => setEditingBook({ ...editingBook, title: e.target.value })}
                              />
                            ) : (
                              book.title
                            )}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            {editingBook?.id === book.id ? (
                              <Input
                                value={editingBook.author}
                                onChange={(e) => setEditingBook({ ...editingBook, author: e.target.value })}
                              />
                            ) : (
                              book.author
                            )}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            {editingBook?.id === book.id ? (
                              <Input
                                value={editingBook.isbn}
                                onChange={(e) => setEditingBook({ ...editingBook, isbn: e.target.value })}
                              />
                            ) : (
                              book.isbn
                            )}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            {editingBook?.id === book.id ? (
                              <Input
                                value={editingBook.category}
                                onChange={(e) => setEditingBook({ ...editingBook, category: e.target.value })}
                              />
                            ) : (
                              book.category
                            )}
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <Badge variant={book.available ? "default" : "secondary"}>
                              {book.available ? "Available" : "Borrowed"}
                            </Badge>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">{book.availableQuantity}/{book.quantity}</TableCell>
                          <TableCell className="text-right">
                            {editingBook?.id === book.id ? (
                              <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="sm" onClick={handleSaveEdit}>
                                  <Check className="h-4 w-4 text-green-500" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={handleCancelEdit}>
                                  <X className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="sm" onClick={() => handleShowQrCode(book)}>
                                  <QrCode className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleEdit(book)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(book)}>
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          No books found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            
            <TabsContent value="available" className="m-0">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead className="hidden md:table-cell">Author</TableHead>
                      <TableHead className="hidden md:table-cell">ISBN</TableHead>
                      <TableHead className="hidden md:table-cell">Category</TableHead>
                      <TableHead className="hidden md:table-cell">Location</TableHead>
                      <TableHead className="hidden md:table-cell">Available</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBooks.length > 0 ? (
                      filteredBooks.map((book) => (
                        <TableRow key={book.id}>
                          <TableCell className="font-medium">{book.title}</TableCell>
                          <TableCell className="hidden md:table-cell">{book.author}</TableCell>
                          <TableCell className="hidden md:table-cell">{book.isbn}</TableCell>
                          <TableCell className="hidden md:table-cell">{book.category}</TableCell>
                          <TableCell className="hidden md:table-cell">{book.shelfLocation}</TableCell>
                          <TableCell className="hidden md:table-cell">{book.availableQuantity}/{book.quantity}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="sm" onClick={() => handleShowQrCode(book)}>
                                <QrCode className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                          No available books found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
            
            <TabsContent value="borrowed" className="m-0">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead className="hidden md:table-cell">Borrowed By</TableHead>
                      <TableHead className="hidden md:table-cell">Due Date</TableHead>
                      <TableHead className="hidden md:table-cell">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBooks.length > 0 ? (
                      filteredBooks.flatMap((book) => 
                        book.borrowings
                          .filter(borrowing => borrowing.status === "BORROWED" || borrowing.status === "OVERDUE")
                          .map((borrowing) => (
                            <TableRow key={`${book.id}-${borrowing.id}`}>
                              <TableCell className="font-medium">{book.title}</TableCell>
                              <TableCell className="hidden md:table-cell">
                                {`${borrowing.user.firstName} ${borrowing.user.lastName}`}
                              </TableCell>
                              <TableCell className="hidden md:table-cell">
                                {new Date(borrowing.dueDate).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="hidden md:table-cell">
                                <Badge variant={borrowing.status === "OVERDUE" ? "destructive" : "outline"}>
                                  {borrowing.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button variant="outline" size="sm">Return</Button>
                                  <Button variant="ghost" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                      )
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          No borrowed books found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={isQrDialogOpen} onOpenChange={setIsQrDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book QR Code</DialogTitle>
            <DialogDescription>
              Scan this QR code to access book details and availability.
            </DialogDescription>
          </DialogHeader>
          {qrBook && <QRCodeDisplay isbn={qrBook.isbn} />}
          <div className="mt-4 pt-4 border-t">
            <p className="font-medium">{qrBook?.title}</p>
            <p className="text-sm text-muted-foreground">by {qrBook?.author}</p>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="text-sm">{qrBook?.category}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="text-sm">{qrBook?.shelfLocation}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="text-sm">
                  <Badge variant={qrBook?.available ? "default" : "secondary"}>
                    {qrBook?.available ? "Available" : "Borrowed"}
                  </Badge>
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Availability</p>
                <p className="text-sm">{qrBook ? `${qrBook.availableQuantity}/${qrBook.quantity}` : ''}</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsQrDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete book: {selectedBook?.title}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
};

export default Books;
