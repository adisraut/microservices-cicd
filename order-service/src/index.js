const express = require('express');
const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

// In-memory order storage
let orders = [
  { id: 1, userId: 1, product: 'Laptop', quantity: 1, amount: 1200 },
  { id: 2, userId: 2, product: 'Mouse', quantity: 2, amount: 50 }
];

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'order-service' });
});

// Get all orders
app.get('/api/orders', (req, res) => {
  res.json({ success: true, data: orders });
});

// Get order by ID
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (order) {
    res.json({ success: true, data: order });
  } else {
    res.status(404).json({ success: false, message: 'Order not found' });
  }
});

// Get orders by user ID
app.get('/api/orders/user/:userId', (req, res) => {
  const userOrders = orders.filter(o => o.userId === parseInt(req.params.userId));
  res.json({ success: true, data: userOrders });
});

// Create new order
app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: orders.length + 1,
    userId: req.body.userId,
    product: req.body.product,
    quantity: req.body.quantity,
    amount: req.body.amount
  };
  orders.push(newOrder);
  res.status(201).json({ success: true, data: newOrder });
});

app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});