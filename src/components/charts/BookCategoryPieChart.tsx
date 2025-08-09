import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface BookCategoryData {
  name: string;
  value: number;
}

interface BookCategoryPieChartProps {
  data: BookCategoryData[];
  colors: string[];
  loading: boolean;
  error: string | null;
}

const BookCategoryPieChart = ({ data, colors, loading, error }: BookCategoryPieChartProps) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p>Loading categories...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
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
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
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
  );
};

export default BookCategoryPieChart;