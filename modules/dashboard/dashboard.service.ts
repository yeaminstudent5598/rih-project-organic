// modules/dashboard/dashboard.service.ts
import Order from '@/modules/order/order.model';
import Product from '@/modules/product/product.model';
import User from '@/modules/user/user.model';
import moment from 'moment'; // (যদি moment.js ইন্সটল করা না থাকে, তবে 'npm install moment' করে নিন)

const getDashboardStats = async () => {
  // 1. Total Revenue (শুধুমাত্র 'Delivered' অর্ডারগুলোর মোট টাকা)
  const revenueResult = await Order.aggregate([
    { $match: { status: 'Delivered' } },
    { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
  ]);
  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

  // 2. Total Orders
  const totalOrders = await Order.countDocuments();

  // 3. Total Products
  const totalProducts = await Product.countDocuments();

  // 4. Total Customers (ইউজার মডেল থেকে)
  const totalCustomers = await User.countDocuments({ role: 'user' });

  // 5. Recent Orders (শেষ ৪টি অর্ডার)
  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(4)
    .select('customerInfo.name status totalAmount createdAt _id')
    .lean();

  const formattedRecentOrders = recentOrders.map((order: any) => ({
    id: order._id.toString(),
    customer: order.customerInfo?.name || "Unknown",
    status: order.status,
    total: order.totalAmount,
    date: order.createdAt
  }));

  // 6. Low Stock Products (স্টক ১০ এর নিচে)
  const lowStockProducts = await Product.find({ stock: { $lt: 10 } })
    .select('name stock _id')
    .limit(5)
    .lean();

  // 7. Last 7 Days Sales Chart Data
  const sevenDaysAgo = moment().subtract(7, 'days').startOf('day').toDate();
  
  const salesResult = await Order.aggregate([
    { 
      $match: { 
        createdAt: { $gte: sevenDaysAgo },
        status: { $in: ['Delivered', 'Processing', 'Shipped'] } 
      } 
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        totalSales: { $sum: '$totalAmount' }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  // ফাকা দিনগুলোর জন্য ডেটা 0 করে সেট করা (যাতে চার্ট ভেঙে না যায়)
  const salesData = [];
  for (let i = 6; i >= 0; i--) {
    const dateStr = moment().subtract(i, 'days').format('YYYY-MM-DD');
    const dayData = salesResult.find((s: any) => s._id === dateStr);
    
    salesData.push({
      date: moment(dateStr).format('MMM DD'),
      "Revenue (৳)": dayData ? dayData.totalSales : 0
    });
  }

  return {
    stats: {
      revenue: totalRevenue,
      orders: totalOrders,
      products: totalProducts,
      customers: totalCustomers,
    },
    salesData,
    recentOrders: formattedRecentOrders,
    lowStockProducts
  };
};

export const DashboardService = {
  getDashboardStats
};