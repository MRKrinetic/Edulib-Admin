
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { BookOpen, Users, Calendar, TrendingUp, ArrowUpRight, Clock, AlertCircle } from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import BASE_URL from "@/config";
import BookCategoryPieChart from "@/components/charts/BookCategoryPieChart";

const Dashboard = () => {
  // Mock data for demonstration
  const barChartData = [
    { name: 'Jan', value: 65 },
    { name: 'Feb', value: 59 },
    { name: 'Mar', value: 80 },
    { name: 'Apr', value: 81 },
    { name: 'May', value: 56 },
    { name: 'Jun', value: 55 },
    { name: 'Jul', value: 40 },
  ];

  // State for book categories data
  const [pieChartData, setPieChartData] = useState([
    { name: 'Fiction', value: 540 },
    { name: 'Science', value: 210 },
    { name: 'History', value: 170 },
    { name: 'Computer', value: 320 },
    { name: 'Others', value: 120 },
  ]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalBooks, setTotalBooks] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [pendingFines, setPendingFines] = useState(0);
  const [borrowedToday, setBorrowedToday] = useState(0);

  const COLORS = ['#5e6df5', '#9c88ff', '#00cec9', '#81ecec', '#a29bfe'];

  // Fetch book categories data from API
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${BASE_URL}/books`);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const books = await response.json();
        setTotalBooks(books.length);
        
        // Process books to get category counts
        const categoryMap = new Map();
        
        books.forEach((book: any) => {
          const category = book.category || 'Uncategorized';
          if (categoryMap.has(category)) {
            categoryMap.set(category, categoryMap.get(category) + 1);
          } else {
            categoryMap.set(category, 1);
          }
        });
        
        // Convert map to array for pie chart
        const categoryData = Array.from(categoryMap.entries()).map(([name, value]) => ({
          name,
          value,
        }));
        
        setPieChartData(categoryData);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch book categories:", err);
        setError("Failed to load book categories");
      } finally {
        setLoading(false);
      }
    };
    
    fetchBooks();
  }, []);

  // Fetch active users count
  useEffect(() => {
    const fetchActiveUsers = async () => {
      try {
        const response = await fetch(`${BASE_URL}/users`);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const users = await response.json();
        
        // Count active users (you may need to adjust this logic based on your API response)
        const active = users.filter((user: any) => 
          user.status === 'ACTIVE' || user.active === true
        ).length;
        
        setActiveUsers(active);
      } catch (err) {
        console.error("Failed to fetch active users:", err);
      }
    };
    
    fetchActiveUsers();
  }, []);

  // Fetch pending fines total
  useEffect(() => {
    const fetchPendingFines = async () => {
      try {
        const response = await fetch(`${BASE_URL}/users`);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const users = await response.json();
        console.log("Users data:", users); // Debug: Log the users data to see its structure
        
        // Calculate total pending fines from all users
        const totalFines = users.reduce((total: number, user: any) => {
          // Check for different possible property names for fine pending
          const finePending = user.finePending || user.totalFinePending || user.fine || 0;
          console.log(`User ${user.name || user.id}: Fine = ${finePending}`); // Debug: Log each user's fine
          return total + (parseFloat(finePending) || 0);
        }, 0);
        
        console.log("Total fines calculated:", totalFines); // Debug: Log the total calculated
        setPendingFines(totalFines);
      } catch (err) {
        console.error("Failed to fetch pending fines:", err);
      }
    };
    
    fetchPendingFines();
  }, []);

  // Fetch borrowed books count for today
  useEffect(() => {
    const fetchBorrowedToday = async () => {
      try {
        const response = await fetch(`${BASE_URL}/borrowings`);
        
        if (!response.ok) {
          throw new Error(`Error: ${response.status}`);
        }
        
        const borrowings = await response.json();
        
        // Filter borrowings for today
        const today = new Date().toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format
        const todayBorrowings = borrowings.filter((borrowing: any) => {
          // Check if borrowing date is today
          const borrowDate = new Date(borrowing.borrowDate).toISOString().split('T')[0];
          return borrowDate === today;
        });
        
        setBorrowedToday(todayBorrowings.length);
      } catch (err) {
        console.error("Failed to fetch today's borrowings:", err);
      }
    };
    
    fetchBorrowedToday();
  }, []);

  const recentActivities = [
    { id: 1, user: 'John Doe', action: 'borrowed', book: 'The Great Gatsby', time: '2 hours ago' },
    { id: 2, user: 'Sarah Kim', action: 'returned', book: 'Clean Code', time: '5 hours ago' },
    { id: 3, user: 'Mike Johnson', action: 'borrowed', book: 'Design Patterns', time: '8 hours ago' },
    { id: 4, user: 'Emily Chen', action: 'paid fine', amount: '$5.50', time: 'Yesterday' },
    { id: 5, user: 'David Wilson', action: 'borrowed', book: 'To Kill a Mockingbird', time: 'Yesterday' },
  ];

  const bookRequests = [
    { id: 1, user: 'Lisa Brown', book: 'Moby Dick', time: '10 minutes ago', status: 'pending' },
    { id: 2, user: 'Alex Smith', book: 'The Catcher in the Rye', time: '30 minutes ago', status: 'pending' },
    { id: 3, user: 'Tom Harris', book: 'Pride and Prejudice', time: '1 hour ago', status: 'pending' },
  ];

  const [requests, setRequests] = useState(bookRequests);

  const handleRequestAction = (id: number, action: 'accept' | 'reject') => {
    setRequests(requests.filter(req => req.id !== id));
    // Here you would also add code to update database
  };

  return (
    <PageLayout title="Dashboard" subtitle="Welcome to EduLib Management System">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Total Books</p>
                <h3 className="text-3xl font-bold">{totalBooks}</h3>
                <p className="text-xs flex items-center text-success mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" /> +2.5% from last month
                </p>
              </div>
              <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-edulib-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Active Users</p>
                <h3 className="text-3xl font-bold">{activeUsers}</h3>
                <p className="text-xs flex items-center text-success mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" /> +4.3% from last month
                </p>
              </div>
              <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-edulib-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Borrowed Today</p>
                <h3 className="text-3xl font-bold">{borrowedToday}</h3>
                <p className="text-xs flex items-center text-success mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" /> +12% from yesterday
                </p>
              </div>
              <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center">
                <Calendar className="h-6 w-6 text-edulib-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="neo-card">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Pending Fines</p>
                <h3 className="text-3xl font-bold">₹{pendingFines.toFixed(2)}</h3>
                <p className="text-xs flex items-center text-danger mt-1">
                  <ArrowUpRight className="h-3 w-3 mr-1" /> +8.1% from last month
                </p>
              </div>
              <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-edulib-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="neo-card lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Borrowings</CardTitle>
            <CardDescription>Number of books borrowed per month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                  <XAxis dataKey="name" tick={{ fill: '#aaa' }} />
                  <YAxis tick={{ fill: '#aaa' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(30, 41, 59, 0.8)', 
                      borderColor: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      color: '#fff'
                    }} 
                  />
                  <Bar dataKey="value" fill="#5e6df5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="neo-card">
          <CardHeader>
            <CardTitle>Book Categories</CardTitle>
            <CardDescription>Distribution by genre</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <BookCategoryPieChart 
                data={pieChartData}
                colors={COLORS}
                loading={loading}
                error={error}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="neo-card">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>Latest actions in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 pb-3 border-b border-border">
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                    {activity.action === 'borrowed' && <BookOpen className="h-4 w-4" />}
                    {activity.action === 'returned' && <Calendar className="h-4 w-4" />}
                    {activity.action === 'paid fine' && <TrendingUp className="h-4 w-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{activity.user}</span> {activity.action}{' '}
                      {activity.book ? <span className="font-medium">{activity.book}</span> : null}
                      {activity.amount ? <span className="font-medium">{activity.amount}</span> : null}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="neo-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Book Requests</CardTitle>
                <CardDescription>Users waiting for approval</CardDescription>
              </div>
              <Badge variant="secondary">{requests.length} Pending</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {requests.length > 0 ? (
              <div className="space-y-4">
                {requests.map((request) => (
                  <div key={request.id} className="flex items-start gap-3 pb-4 border-b border-border">
                    <div className="h-8 w-8 rounded-full bg-amber-500/10 flex items-center justify-center">
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        <span className="font-medium">{request.user}</span> requested to borrow{' '}
                        <span className="font-medium">{request.book}</span>
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                        <Clock className="h-3 w-3" /> {request.time}
                      </p>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="border-green-500/30 hover:bg-green-500/10 hover:text-green-500"
                          onClick={() => handleRequestAction(request.id, 'accept')}
                        >
                          Accept
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="border-red-500/30 hover:bg-red-500/10 hover:text-red-500"
                          onClick={() => handleRequestAction(request.id, 'reject')}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>No pending requests right now</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
};

export default Dashboard;
