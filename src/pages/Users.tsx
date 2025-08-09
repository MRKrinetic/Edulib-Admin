
import { useState, useEffect } from "react";
import { PlusCircle, Search, Edit, Trash2, Check, X, Filter } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Define User interface based on API response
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
  borrowings: Borrowing[];
}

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
  available: boolean;
}

interface Borrowing {
  id: number;
  book: Book;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
  fineAmount: number | null;
  finePaid: boolean;
  overdue: boolean;
}

// Define new user form data interface
interface NewUserData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  userType: string;
  studentId?: string;
}

const Users = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newUser, setNewUser] = useState<NewUserData>({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    userType: "STUDENT",
    studentId: "",
  });
  
  const API_BASE_URL = BASE_URL;

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/users`);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const data = await response.json();
        setUsers(data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch users:", err);
        setError("Failed to load users. Please try again later.");
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Search users from API when search term changes
  useEffect(() => {
    const searchUsers = async () => {
      // Only search if there's a search term and it's at least 3 characters
      if (searchTerm && searchTerm.length >= 3) {
        try {
          setLoading(true);
          const response = await fetch(`${API_BASE_URL}/users/search?keyword=${encodeURIComponent(searchTerm)}`);
          
          if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
          }
          
          const data = await response.json();
          setUsers(data);
        } catch (err) {
          console.error("Failed to search users:", err);
          setError("Failed to search users. Please try again.");
        } finally {
          setLoading(false);
        }
      } else if (searchTerm === "") {
        // If search is cleared, fetch all users again
        const fetchAllUsers = async () => {
          try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/users`);
            
            if (!response.ok) {
              throw new Error(`Error: ${response.status}`);
            }
            
            const data = await response.json();
            setUsers(data);
          } catch (err) {
            console.error("Failed to fetch users:", err);
          } finally {
            setLoading(false);
          }
        };
        
        fetchAllUsers();
      }
    };

    // Debounce search to avoid too many API calls
    const timeoutId = setTimeout(() => {
      searchUsers();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Sort users by fine pending and get top 3
  const getTopFineUsers = (allUsers: User[]) => {
    return [...allUsers].sort((a, b) => b.totalFinePending - a.totalFinePending).slice(0, 3);
  };

  const filteredUsers = users.filter(user => {
    // Apply search filter
    const fullName = `${user.firstName} ${user.lastName}`;
    const matchesSearch = fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.studentId && user.studentId.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Apply status filter if active
    const matchesStatus = filterStatus === null || 
      (filterStatus === "Active" && user.active) ||
      (filterStatus === "Inactive" && !user.active);
    
    return matchesSearch && matchesStatus;
  });

  // Get users to display - either filtered results or top fine users if filtered results are less than 3
  const usersToDisplay = () => {
    if (filteredUsers.length >= 3 || searchTerm || filterStatus !== null) {
      return filteredUsers;
    } else {
      // If no search/filter and less than 3 results, show top fine users
      return getTopFineUsers(users);
    }
  };

  const displayUsers = usersToDisplay();

  const handleEdit = (user: User) => {
    setEditingUser({ ...user });
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;
    
    try {
      setLoading(true);
      
      // Use the appropriate endpoint based on user type
      let endpoint;
      if (editingUser.userType === "STUDENT" && editingUser.studentId) {
        endpoint = `${API_BASE_URL}/users/student/${editingUser.studentId}`;
      } else {
        endpoint = `${API_BASE_URL}/users/${editingUser.id}`;
      }
      
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingUser),
      });
      
      if (!response.ok) {
        // If the student ID endpoint fails, try the regular ID endpoint as fallback
        if (editingUser.userType === "STUDENT" && editingUser.studentId) {
          const fallbackEndpoint = `${API_BASE_URL}/users/${editingUser.id}`;
          const fallbackResponse = await fetch(fallbackEndpoint, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(editingUser),
          });
          
          if (!fallbackResponse.ok) {
            throw new Error(`Error: ${response.status}`);
          }
          
          const updatedUser = await fallbackResponse.json();
          setUsers(users.map(user => user.id === editingUser.id ? updatedUser : user));
        } else {
          throw new Error(`Error: ${response.status}`);
        }
      } else {
        const updatedUser = await response.json();
        setUsers(users.map(user => user.id === editingUser.id ? updatedUser : user));
      }
      
      setEditingUser(null);
      setError(null); // Clear any previous errors
    } catch (err) {
      console.error("Failed to update user:", err);
      setError("Failed to update user. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
  };

  const handleDeleteClick = (user: User) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedUser) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/users/${selectedUser.id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      // Update local state
      setUsers(users.filter(user => user.id !== selectedUser.id));
      setIsDeleteDialogOpen(false);
    } catch (err) {
      console.error("Failed to delete user:", err);
      setError("Failed to delete user. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUser),
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const addedUser = await response.json();
      
      // Update local state
      setUsers([...users, addedUser]);
      setIsAddUserOpen(false);
      
      // Reset form
      setNewUser({
        firstName: "",
        lastName: "",
        email: "",
        phoneNumber: "",
        userType: "STUDENT",
        studentId: "",
      });
    } catch (err) {
      console.error("Failed to add user:", err);
      setError("Failed to add user. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleActivateUser = async (user: User) => {
    try {
      setLoading(true);
      const endpoint = user.active ? 'deactivate' : 'activate';
      
      // Use student ID endpoint for students, regular ID endpoint for other user types
      let apiUrl;
      if (user.userType === "STUDENT" && user.studentId) {
        apiUrl = `${API_BASE_URL}/users/student/${user.studentId}/${endpoint}`;
      } else {
        apiUrl = `${API_BASE_URL}/users/${user.id}/${endpoint}`;
      }
      
      const response = await fetch(apiUrl, {
        method: 'PUT',
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      // Update local state
      setUsers(users.map(u => u.id === user.id ? { ...u, active: !u.active } : u));
    } catch (err) {
      console.error(`Failed to ${user.active ? 'deactivate' : 'activate'} user:`, err);
      setError(`Failed to ${user.active ? 'deactivate' : 'activate'} user. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout title="User Management" subtitle="Manage library users">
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
                placeholder="Search users..."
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
                  <DropdownMenuItem onClick={() => setFilterStatus("Active")}>
                    Active
                    {filterStatus === "Active" && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus("Inactive")}>
                    Inactive
                    {filterStatus === "Inactive" && <Check className="ml-2 h-4 w-4" />}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
                <DialogTrigger asChild>
                  <Button className="flex gap-2">
                    <PlusCircle className="h-4 w-4" />
                    <span>Add User</span>
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New User</DialogTitle>
                    <DialogDescription>
                      Enter user details to add a new library member.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="firstName" className="text-right">
                        First Name
                      </Label>
                      <Input
                        id="firstName"
                        placeholder="First name"
                        className="col-span-3"
                        value={newUser.firstName}
                        onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="lastName" className="text-right">
                        Last Name
                      </Label>
                      <Input
                        id="lastName"
                        placeholder="Last name"
                        className="col-span-3"
                        value={newUser.lastName}
                        onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="email" className="text-right">
                        Email
                      </Label>
                      <Input
                        id="email"
                        placeholder="Email address"
                        className="col-span-3"
                        value={newUser.email}
                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="phoneNumber" className="text-right">
                        Phone
                      </Label>
                      <Input
                        id="phoneNumber"
                        placeholder="Phone number"
                        className="col-span-3"
                        value={newUser.phoneNumber}
                        onChange={(e) => setNewUser({ ...newUser, phoneNumber: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="userType" className="text-right">
                        User Type
                      </Label>
                      <Select 
                        value={newUser.userType} 
                        onValueChange={(value) => setNewUser({ ...newUser, userType: value })}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue placeholder="Select user type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="STUDENT">Student</SelectItem>
                          <SelectItem value="FACULTY">Faculty</SelectItem>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {newUser.userType === "STUDENT" && (
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="studentId" className="text-right">
                          Student ID
                        </Label>
                        <Input
                          id="studentId"
                          placeholder="Student ID"
                          className="col-span-3"
                          value={newUser.studentId || ""}
                          onChange={(e) => setNewUser({ ...newUser, studentId: e.target.value })}
                        />
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button onClick={handleAddUser}>
                      Add User
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="hidden md:table-cell">Phone</TableHead>
                  <TableHead className="hidden md:table-cell">Type</TableHead>
                  <TableHead className="hidden md:table-cell">Student ID</TableHead>
                  <TableHead className="hidden md:table-cell">Status</TableHead>
                  <TableHead className="hidden md:table-cell">Joined</TableHead>
                  <TableHead className="hidden md:table-cell">Books</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-edulib-500"></div>
                        <span className="ml-2">Loading users...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {editingUser?.id === user.id ? (
                          <div className="flex gap-2">
                            <Input
                              value={editingUser.firstName}
                              onChange={(e) => setEditingUser({ ...editingUser, firstName: e.target.value })}
                              className="w-1/2"
                            />
                            <Input
                              value={editingUser.lastName}
                              onChange={(e) => setEditingUser({ ...editingUser, lastName: e.target.value })}
                              className="w-1/2"
                            />
                          </div>
                        ) : (
                          `${user.firstName} ${user.lastName}`
                        )}
                      </TableCell>
                      <TableCell>
                        {editingUser?.id === user.id ? (
                          <Input
                            value={editingUser.email}
                            onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                          />
                        ) : (
                          user.email
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {editingUser?.id === user.id ? (
                          <Input
                            value={editingUser.phoneNumber}
                            onChange={(e) => setEditingUser({ ...editingUser, phoneNumber: e.target.value })}
                          />
                        ) : (
                          user.phoneNumber
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {editingUser?.id === user.id ? (
                          <Select 
                            value={editingUser.userType} 
                            onValueChange={(value) => setEditingUser({ ...editingUser, userType: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select user type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="STUDENT">Student</SelectItem>
                              <SelectItem value="FACULTY">Faculty</SelectItem>
                              <SelectItem value="ADMIN">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          user.userType
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {editingUser?.id === user.id ? (
                          <Input
                            value={editingUser.studentId || ""}
                            onChange={(e) => setEditingUser({ ...editingUser, studentId: e.target.value })}
                          />
                        ) : (
                          user.studentId || "-"
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge 
                          variant={user.active ? "default" : "secondary"}
                          className="cursor-pointer"
                          onClick={() => handleActivateUser(user)}
                        >
                          {user.active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {new Date(user.registrationDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{user.currentIssuedBooks}</TableCell>
                      <TableCell className="text-right">
                        {editingUser?.id === user.id ? (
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
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(user)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDeleteClick(user)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      No users found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete user: {selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : ''}? This action cannot be undone.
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

export default Users;
