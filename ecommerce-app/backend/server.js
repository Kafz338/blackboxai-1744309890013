const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory data storage (can be replaced with a database)
let users = [];
let products = [
  {
    id: 1,
    name: "Classic White T-Shirt",
    price: 1500,
    category: "T-Shirts",
    image: "https://images.pexels.com/photos/1020585/pexels-photo-1020585.jpeg",
    isNew: true,
    description: "Premium cotton white t-shirt"
  },
  {
    id: 2,
    name: "Blue Denim Jeans",
    price: 3500,
    category: "Jeans",
    image: "https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg",
    isNew: false,
    description: "Comfortable slim-fit denim jeans"
  },
  {
    id: 3,
    name: "Black Leather Jacket",
    price: 8500,
    category: "Jackets",
    image: "https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg",
    isNew: true,
    description: "Genuine leather jacket with modern design"
  },
  {
    id: 4,
    name: "Red Summer Dress",
    price: 4200,
    category: "Dresses",
    image: "https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg",
    isNew: true,
    description: "Elegant summer dress for any occasion"
  },
  {
    id: 5,
    name: "Grey Hoodie",
    price: 2800,
    category: "Hoodies",
    image: "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg",
    isNew: false,
    description: "Comfortable cotton blend hoodie"
  },
  {
    id: 6,
    name: "Black Sneakers",
    price: 5500,
    category: "Shoes",
    image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg",
    isNew: true,
    description: "Stylish and comfortable sneakers"
  },
  {
    id: 7,
    name: "Floral Blouse",
    price: 2200,
    category: "Tops",
    image: "https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg",
    isNew: false,
    description: "Beautiful floral pattern blouse"
  },
  {
    id: 8,
    name: "Khaki Cargo Pants",
    price: 3200,
    category: "Pants",
    image: "https://images.pexels.com/photos/1598508/pexels-photo-1598508.jpeg",
    isNew: true,
    description: "Durable cargo pants with multiple pockets"
  }
];

let orders = [];
let carts = {};

// Routes

// Get all products
app.get('/api/products', (req, res) => {
  res.json(products);
});

// Get single product
app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ message: 'Product not found' });
  }
});

// User registration
app.post('/api/auth/register', (req, res) => {
  const { email, password, name, phone } = req.body;
  
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  const newUser = {
    id: users.length + 1,
    email,
    password, // In production, hash this!
    name,
    phone,
    createdAt: new Date(),
    favorites: []
  };
  
  users.push(newUser);
  res.status(201).json({ 
    message: 'User registered successfully',
    user: { id: newUser.id, email: newUser.email, name: newUser.name, phone: newUser.phone }
  });
});

// User login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email && u.password === password);
  if (user) {
    res.json({ 
      message: 'Login successful',
      user: { id: user.id, email: user.email, name: user.name, phone: user.phone, favorites: user.favorites }
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// Get user profile
app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (user) {
    res.json({ 
      id: user.id, 
      email: user.email, 
      name: user.name, 
      phone: user.phone,
      favorites: user.favorites 
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// Update user profile
app.put('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (user) {
    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.email = req.body.email || user.email;
    res.json({ 
      message: 'Profile updated successfully',
      user: { id: user.id, email: user.email, name: user.name, phone: user.phone }
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// Toggle favorite product
app.post('/api/users/:id/favorites', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  const { productId } = req.body;
  
  if (user) {
    const index = user.favorites.indexOf(productId);
    if (index > -1) {
      user.favorites.splice(index, 1);
    } else {
      user.favorites.push(productId);
    }
    res.json({ favorites: user.favorites });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// Get cart
app.get('/api/cart/:userId', (req, res) => {
  const userId = req.params.userId;
  const cart = carts[userId] || [];
  res.json(cart);
});

// Add to cart
app.post('/api/cart/:userId', (req, res) => {
  const userId = req.params.userId;
  const { productId, quantity } = req.body;
  
  if (!carts[userId]) {
    carts[userId] = [];
  }
  
  const existingItem = carts[userId].find(item => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    carts[userId].push({ productId, quantity });
  }
  
  res.json({ message: 'Item added to cart', cart: carts[userId] });
});

// Update cart item
app.put('/api/cart/:userId/:productId', (req, res) => {
  const userId = req.params.userId;
  const productId = parseInt(req.params.productId);
  const { quantity } = req.body;
  
  if (carts[userId]) {
    const item = carts[userId].find(item => item.productId === productId);
    if (item) {
      item.quantity = quantity;
      res.json({ message: 'Cart updated', cart: carts[userId] });
    } else {
      res.status(404).json({ message: 'Item not found in cart' });
    }
  } else {
    res.status(404).json({ message: 'Cart not found' });
  }
});

// Remove from cart
app.delete('/api/cart/:userId/:productId', (req, res) => {
  const userId = req.params.userId;
  const productId = parseInt(req.params.productId);
  
  if (carts[userId]) {
    carts[userId] = carts[userId].filter(item => item.productId !== productId);
    res.json({ message: 'Item removed from cart', cart: carts[userId] });
  } else {
    res.status(404).json({ message: 'Cart not found' });
  }
});

// Clear cart
app.delete('/api/cart/:userId', (req, res) => {
  const userId = req.params.userId;
  carts[userId] = [];
  res.json({ message: 'Cart cleared' });
});

// Create order
app.post('/api/orders', (req, res) => {
  const { userId, items, deliveryDetails, paymentMethod, total } = req.body;
  
  const newOrder = {
    id: orders.length + 1,
    userId,
    items,
    deliveryDetails,
    paymentMethod,
    total,
    status: 'pending',
    trackingStages: [
      { stage: 'Order Placed', completed: true, date: new Date() },
      { stage: 'Processing', completed: false, date: null },
      { stage: 'Shipped', completed: false, date: null },
      { stage: 'Out for Delivery', completed: false, date: null },
      { stage: 'Delivered', completed: false, date: null }
    ],
    createdAt: new Date()
  };
  
  orders.push(newOrder);
  
  // Clear user's cart after order
  carts[userId] = [];
  
  res.status(201).json({ 
    message: 'Order created successfully',
    order: newOrder
  });
});

// Get user orders
app.get('/api/orders/user/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const userOrders = orders.filter(o => o.userId === userId);
  res.json(userOrders);
});

// Get single order
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

// Update order status (for tracking)
app.put('/api/orders/:id/status', (req, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  const { stage } = req.body;
  
  if (order) {
    const stageIndex = order.trackingStages.findIndex(s => s.stage === stage);
    if (stageIndex !== -1) {
      order.trackingStages[stageIndex].completed = true;
      order.trackingStages[stageIndex].date = new Date();
      
      // Update order status
      if (stage === 'Delivered') {
        order.status = 'delivered';
      } else if (stage === 'Shipped') {
        order.status = 'shipped';
      } else if (stage === 'Processing') {
        order.status = 'processing';
      }
      
      res.json({ message: 'Order status updated', order });
    } else {
      res.status(400).json({ message: 'Invalid stage' });
    }
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

// M-Pesa STK Push (Lipa Na M-Pesa Online)
app.post('/api/payment/mpesa', async (req, res) => {
  const { phoneNumber, amount, orderId } = req.body;
  
  try {
    // M-Pesa Daraja API credentials (use environment variables in production)
    const consumerKey = process.env.MPESA_CONSUMER_KEY || 'YOUR_CONSUMER_KEY';
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET || 'YOUR_CONSUMER_SECRET';
    const shortcode = process.env.MPESA_SHORTCODE || '174379';
    const passkey = process.env.MPESA_PASSKEY || 'YOUR_PASSKEY';
    
    // Get OAuth token
    const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
    const tokenResponse = await axios.get(
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      {
        headers: {
          Authorization: `Basic ${auth}`
        }
      }
    );
    
    const accessToken = tokenResponse.data.access_token;
    
    // Generate timestamp
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
    
    // Generate password
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
    
    // STK Push request
    const stkPushResponse = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      {
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(amount),
        PartyA: phoneNumber,
        PartyB: shortcode,
        PhoneNumber: phoneNumber,
        CallBackURL: `${process.env.CALLBACK_URL || 'https://yourdomain.com'}/api/payment/mpesa/callback`,
        AccountReference: `Order${orderId}`,
        TransactionDesc: `Payment for Order ${orderId}`
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );
    
    res.json({
      message: 'STK Push sent successfully',
      data: stkPushResponse.data
    });
    
  } catch (error) {
    console.error('M-Pesa Error:', error.response?.data || error.message);
    res.status(500).json({ 
      message: 'Payment initiation failed',
      error: error.response?.data || error.message 
    });
  }
});

// M-Pesa callback
app.post('/api/payment/mpesa/callback', (req, res) => {
  console.log('M-Pesa Callback:', JSON.stringify(req.body, null, 2));
  
  const { Body } = req.body;
  
  if (Body && Body.stkCallback) {
    const { ResultCode, ResultDesc, CallbackMetadata } = Body.stkCallback;
    
    if (ResultCode === 0) {
      // Payment successful
      console.log('Payment successful:', ResultDesc);
      
      // Update order status here
      // Extract order ID from AccountReference and update
    } else {
      // Payment failed
      console.log('Payment failed:', ResultDesc);
    }
  }
  
  res.json({ message: 'Callback received' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
