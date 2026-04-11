// modules/analytics/analytics.service.ts
import Order from '@/modules/order/order.model';
import User from '@/modules/user/user.model';
import moment from 'moment';

const getAnalyticsData = async () => {
  // ১. Revenue Overview (গত ৬ মাসের ডেলিভার্ড অর্ডার থেকে)
  const sixMonthsAgo = moment().subtract(5, 'months').startOf('month').toDate();
  const revenueData = await Order.aggregate([
    { $match: { status: 'Delivered', createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        revenue: { $sum: '$totalAmount' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  // চার্টের জন্য মাস অনুযায়ী সাজানো (যেমন: Oct '25)
  const formattedRevenue = [];
  for (let i = 5; i >= 0; i--) {
    const d = moment().subtract(i, 'months');
    const monthNum = d.month() + 1;
    const yearNum = d.year();
    const found = revenueData.find((r: any) => r._id.month === monthNum && r._id.year === yearNum);
    formattedRevenue.push({
      name: d.format("MMM 'YY"),
      revenue: found ? found.revenue : 0
    });
  }

  // ২. Top Selling Products (সবচেয়ে বেশি বিক্রি হওয়া ৫টি প্রোডাক্ট)
  const topProducts = await Order.aggregate([
    { $match: { status: { $in: ['Delivered', 'Shipped', 'Processing'] } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.name', sold: { $sum: '$items.quantity' } } },
    { $sort: { sold: -1 } },
    { $limit: 5 },
    { $project: { name: '$_id', sold: 1, _id: 0 } }
  ]);

  // ৩. Key Metrics (Average Order Value & New Customers)
  const totalDelivered = await Order.countDocuments({ status: 'Delivered' });
  const totalRevenueAgg = await Order.aggregate([
    { $match: { status: 'Delivered' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);
  const totalRevenue = totalRevenueAgg.length > 0 ? totalRevenueAgg[0].total : 0;
  const avgOrderValue = totalDelivered > 0 ? (totalRevenue / totalDelivered) : 0;

  // গত ৩০ দিনের নতুন কাস্টমার
  const thirtyDaysAgo = moment().subtract(30, 'days').toDate();
  const newCustomers = await User.countDocuments({ role: 'user', createdAt: { $gte: thirtyDaysAgo } });

  return {
    salesData: formattedRevenue,
    topProductsData: topProducts,
    keyMetrics: {
      avgOrderValue: avgOrderValue,
      newCustomers: newCustomers,
      totalDeliveredOrders: totalDelivered
    }
  };
};

export const AnalyticsService = { getAnalyticsData };