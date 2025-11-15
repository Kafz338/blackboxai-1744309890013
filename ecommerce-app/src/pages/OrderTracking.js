import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/orders/${orderId}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Failed to fetch order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Order not found</h2>
          <Link to="/orders" className="text-blue-500 hover:text-blue-600">
            View all orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Order Tracking</h1>
            <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-semibold">
              Order #{order.id}
            </span>
          </div>

          {/* Order Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-lg font-semibold mb-2">Delivery Information</h3>
              <p className="text-gray-600">{order.deliveryDetails.fullName}</p>
              <p className="text-gray-600">{order.deliveryDetails.phone}</p>
              <p className="text-gray-600">{order.deliveryDetails.address}</p>
              <p className="text-gray-600">{order.deliveryDetails.city}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Delivery Schedule</h3>
              <p className="text-gray-600">Date: {order.deliveryDetails.deliveryDate}</p>
              <p className="text-gray-600">Time: {order.deliveryDetails.deliveryTime}</p>
              <p className="text-gray-600 mt-2">Payment: {order.paymentMethod === 'mpesa' ? 'M-Pesa' : 'Cash on Delivery'}</p>
            </div>
          </div>

          {/* Tracking Timeline */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-6">Tracking Status</h3>
            <div className="relative">
              {order.trackingStages.map((stage, index) => (
                <div key={index} className="flex items-start mb-8 last:mb-0">
                  <div className="relative">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        stage.completed ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      {stage.completed ? (
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <div className="w-3 h-3 bg-white rounded-full"></div>
                      )}
                    </div>
                    {index < order.trackingStages.length - 1 && (
                      <div
                        className={`absolute left-1/2 transform -translate-x-1/2 w-1 h-16 ${
                          stage.completed ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      ></div>
                    )}
                  </div>
                  <div className="ml-6 flex-1">
                    <h4 className={`text-lg font-semibold ${stage.completed ? 'text-green-600' : 'text-gray-400'}`}>
                      {stage.stage}
                    </h4>
                    {stage.date && (
                      <p className="text-gray-600 text-sm">
                        {new Date(stage.date).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Order Items</h3>
            <div className="space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center border-b pb-4">
                  <div>
                    <p className="font-medium">Product ID: {item.productId}</p>
                    <p className="text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">KSh {(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-6 pt-4 border-t">
              <span className="text-xl font-bold">Total</span>
              <span className="text-2xl font-bold text-blue-600">KSh {order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/orders"
            className="bg-blue-500 text-white px-8 py-3 rounded-lg hover:bg-blue-600 transition inline-block"
          >
            View All Orders
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
