
import { useState } from "react";
import { Calendar, Download, BarChart2, PieChart, LineChart, Filter, BookOpen } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartPie, Pie, Cell, LineChart as RechartLine, Line } from "recharts";
import PageLayout from "@/components/layout/PageLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import BASE_URL from "@/config";
import BookCategoryPieChart from "@/components/charts/BookCategoryPieChart";
const Reports = () => {
  const [pieChartData, setPieChartData] = useState([
    { name: 'Fiction', value: 540 },
    { name: 'Science', value: 210 },
    { name: 'History', value: 170 },
    { name: 'Computer', value: 320 },
    { name: 'Others', value: 120 },
  ]);
  const [loading, setLoading] = useState(false); // <-- Add this line
  const [error, setError] = useState<string | null>(null); // <-- Add this line
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("daily");

  // Mock data for demonstration
  const dailyData = [
    { name: 'Mon', borrowed: 12, returned: 8 },
    { name: 'Tue', borrowed: 19, returned: 14 },
    { name: 'Wed', borrowed: 15, returned: 11 },
    { name: 'Thu', borrowed: 14, returned: 13 },
    { name: 'Fri', borrowed: 23, returned: 17 },
    { name: 'Sat', borrowed: 10, returned: 5 },
    { name: 'Sun', borrowed: 5, returned: 9 },
  ];

  const monthlyData = [
    { name: 'Jan', borrowed: 140, returned: 120 },
    { name: 'Feb', borrowed: 160, returned: 150 },
    { name: 'Mar', borrowed: 180, returned: 170 },
    { name: 'Apr', borrowed: 220, returned: 200 },
    { name: 'May', borrowed: 200, returned: 190 },
    { name: 'Jun', borrowed: 170, returned: 160 },
    { name: 'Jul', borrowed: 190, returned: 180 },
    { name: 'Aug', borrowed: 210, returned: 190 },
    { name: 'Sep', borrowed: 230, returned: 210 },
    { name: 'Oct', borrowed: 240, returned: 220 },
    { name: 'Nov', borrowed: 250, returned: 230 },
    { name: 'Dec', borrowed: 210, returned: 190 },
  ];

  const yearlyData = [
    { name: '2020', borrowed: 1200, returned: 1150 },
    { name: '2021', borrowed: 1400, returned: 1350 },
    { name: '2022', borrowed: 1700, returned: 1600 },
    { name: '2023', borrowed: 2100, returned: 2000 },
    { name: '2024', borrowed: 2600, returned: 2450 },
    { name: '2025', borrowed: 1800, returned: 1700 },
  ];

  const categoryData = [
    { name: 'Fiction', value: 540 },
    { name: 'Science', value: 210 },
    { name: 'History', value: 170 },
    { name: 'Computer', value: 320 },
    { name: 'Biography', value: 150 },
    { name: 'Others', value: 110 },
  ];

  const userTypeData = [
    { name: 'Students', value: 720 },
    { name: 'Faculty', value: 180 },
    { name: 'Staff', value: 100 },
  ];

  const COLORS = ['#5e6df5', '#9c88ff', '#00cec9', '#81ecec', '#a29bfe', '#74b9ff'];

  const handleDownloadReport = () => {
    toast({
      title: "Report Downloaded",
      description: `The ${activeTab} report has been downloaded successfully.`,
    });
  };

  return (
    <PageLayout title="Reports" subtitle="Generate detailed borrowing reports and analytics">
      <Tabs defaultValue="daily" onValueChange={setActiveTab}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <TabsList>
            <TabsTrigger value="daily" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Daily</span>
            </TabsTrigger>
            <TabsTrigger value="monthly" className="flex items-center gap-2">
              <BarChart2 className="h-4 w-4" />
              <span>Monthly</span>
            </TabsTrigger>
            <TabsTrigger value="yearly" className="flex items-center gap-2">
              <LineChart className="h-4 w-4" />
              <span>Yearly</span>
            </TabsTrigger>
          </TabsList>
          
          <Button onClick={handleDownloadReport} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span>Download Report</span>
          </Button>
        </div>

        <TabsContent value="daily" className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center mb-4">
                    <BookOpen className="h-6 w-6 text-edulib-500" />
                  </div>
                  <h3 className="text-2xl font-bold">98</h3>
                  <p className="text-muted-foreground">Books Borrowed Today</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                    <BookOpen className="h-6 w-6 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-bold">77</h3>
                  <p className="text-muted-foreground">Books Returned Today</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-amber-500/10 rounded-full flex items-center justify-center mb-4">
                    <Filter className="h-6 w-6 text-amber-500" />
                  </div>
                  <h3 className="text-2xl font-bold">34</h3>
                  <p className="text-muted-foreground">Active Users Today</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="neo-card lg:col-span-2">
              <CardHeader>
                <CardTitle>Daily Borrowing Activity</CardTitle>
                <CardDescription>Books borrowed and returned by day of the week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
                      <Bar dataKey="borrowed" fill="#5e6df5" name="Borrowed" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="returned" fill="#00cec9" name="Returned" radius={[4, 4, 0, 0]} />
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
        </TabsContent>

        <TabsContent value="monthly" className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center mb-4">
                    <BookOpen className="h-6 w-6 text-edulib-500" />
                  </div>
                  <h3 className="text-2xl font-bold">1,247</h3>
                  <p className="text-muted-foreground">Books Borrowed This Month</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                    <BookOpen className="h-6 w-6 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-bold">1,105</h3>
                  <p className="text-muted-foreground">Books Returned This Month</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-amber-500/10 rounded-full flex items-center justify-center mb-4">
                    <Filter className="h-6 w-6 text-amber-500" />
                  </div>
                  <h3 className="text-2xl font-bold">342</h3>
                  <p className="text-muted-foreground">Active Users This Month</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <Card className="neo-card">
              <CardHeader>
                <CardTitle>Monthly Borrowing Trends</CardTitle>
                <CardDescription>Books borrowed and returned by month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
                      <Bar dataKey="borrowed" fill="#5e6df5" name="Borrowed" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="returned" fill="#00cec9" name="Returned" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <Card className="neo-card">
              <CardHeader>
                <CardTitle>Book Categories</CardTitle>
                <CardDescription>Most borrowed categories this month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartPie>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(30, 41, 59, 0.8)', 
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                    </RechartPie>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="neo-card">
              <CardHeader>
                <CardTitle>User Distribution</CardTitle>
                <CardDescription>Borrowings by user type this month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartPie>
                      <Pie
                        data={userTypeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {userTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(30, 41, 59, 0.8)', 
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                    </RechartPie>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="yearly" className="pt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-edulib-500/10 rounded-full flex items-center justify-center mb-4">
                    <BookOpen className="h-6 w-6 text-edulib-500" />
                  </div>
                  <h3 className="text-2xl font-bold">12,458</h3>
                  <p className="text-muted-foreground">Books Borrowed This Year</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-green-500/10 rounded-full flex items-center justify-center mb-4">
                    <BookOpen className="h-6 w-6 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-bold">11,975</h3>
                  <p className="text-muted-foreground">Books Returned This Year</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="neo-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center">
                  <div className="h-12 w-12 bg-amber-500/10 rounded-full flex items-center justify-center mb-4">
                    <Filter className="h-6 w-6 text-amber-500" />
                  </div>
                  <h3 className="text-2xl font-bold">1,245</h3>
                  <p className="text-muted-foreground">Total Active Users</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <Card className="neo-card">
              <CardHeader>
                <CardTitle>Yearly Borrowing Trends</CardTitle>
                <CardDescription>Books borrowed and returned by year</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartLine data={yearlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
                      <Line 
                        type="monotone" 
                        dataKey="borrowed" 
                        stroke="#5e6df5" 
                        name="Borrowed" 
                        strokeWidth={2} 
                        dot={{ r: 5 }}
                        activeDot={{ r: 8 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="returned" 
                        stroke="#00cec9" 
                        name="Returned" 
                        strokeWidth={2} 
                        dot={{ r: 5 }}
                        activeDot={{ r: 8 }}
                      />
                    </RechartLine>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <Card className="neo-card">
          <CardHeader>
            <CardTitle>Book Categories</CardTitle>
            <CardDescription>Distribution by genre</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <p>Loading categories...</p>
                </div>
              ) : error ? (
                <div className="flex items-center justify-center h-full text-red-500">
                  <p>{error}</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(30, 41, 59, 0.8)', 
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                      formatter={(value: any) => [`${value} books`, '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

            <Card className="neo-card">
              <CardHeader>
                <CardTitle>User Distribution</CardTitle>
                <CardDescription>Borrowings by user type this year</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartPie>
                      <Pie
                        data={userTypeData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {userTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(30, 41, 59, 0.8)', 
                          borderColor: 'rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                    </RechartPie>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
};

export default Reports;
