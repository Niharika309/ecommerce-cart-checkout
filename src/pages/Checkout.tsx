import React, { useMemo } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { calculateSubtotal, calculateTax, calculateTotal } from '../utils/calculations';
import { PaymentMethodType } from '../types';

const addressSchema = Yup.object().shape({
  fullName: Yup.string().required('Full name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  phone: Yup.string().required('Phone number is required'),
  address: Yup.string().required('Address is required'),
  city: Yup.string().required('City is required'),
  state: Yup.string().required('State is required'),
  zipCode: Yup.string().required('Zip code is required'),
  country: Yup.string().required('Country is required'),
});

const paymentSchema = Yup.object().shape({
  paymentMethod: Yup.string().required('Payment method is required'),
  cardNumber: Yup.string().when('paymentMethod', {
    is: (val: PaymentMethodType) => val === 'credit-card' || val === 'debit-card',
    then: (schema) => schema.required('Card number is required').min(16, 'Invalid card number'),
    otherwise: (schema) => schema.notRequired(),
  }),
  cardHolder: Yup.string().when('paymentMethod', {
    is: (val: PaymentMethodType) => val === 'credit-card' || val === 'debit-card',
    then: (schema) => schema.required('Card holder name is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  expiryDate: Yup.string().when('paymentMethod', {
    is: (val: PaymentMethodType) => val === 'credit-card' || val === 'debit-card',
    then: (schema) => schema.required('Expiry date is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  cvv: Yup.string().when('paymentMethod', {
    is: (val: PaymentMethodType) => val === 'credit-card' || val === 'debit-card',
    then: (schema) => schema.required('CVV is required').min(3, 'Invalid CVV'),
    otherwise: (schema) => schema.notRequired(),
  }),
});

export const Checkout: React.FC = () => {
  const { state, dispatch } = useCart();
  const navigate = useNavigate();

  const subtotal = useMemo(() => calculateSubtotal(state.items), [state.items]);
  const tax = useMemo(() => calculateTax(subtotal), [subtotal]);
  const total = useMemo(
    () => calculateTotal(subtotal, tax, state.discount),
    [subtotal, tax, state.discount]
  );

  const initialValues = {
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    paymentMethod: '' as PaymentMethodType,
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
  };

  const handleSubmit = (values: typeof initialValues) => {
    const order = {
      id: Date.now().toString(),
      items: state.items,
      address: {
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        address: values.address,
        city: values.city,
        state: values.state,
        zipCode: values.zipCode,
        country: values.country,
      },
      paymentMethod: {
        type: values.paymentMethod as PaymentMethodType,
        cardNumber: values.cardNumber || undefined,
        cardHolder: values.cardHolder || undefined,
        expiryDate: values.expiryDate || undefined,
        cvv: values.cvv || undefined,
      },
      subtotal,
      tax,
      discount: state.discount,
      total,
      couponCode: state.couponCode || undefined,
      createdAt: new Date().toISOString(),
    };

    // Save order to localStorage
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear cart
    dispatch({ type: 'CLEAR_CART' });

    // Navigate to order summary
    navigate('/order-summary', { state: { order } });
  };

  if (state.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
        <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Checkout
      </h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Formik
            initialValues={initialValues}
            validationSchema={Yup.object().shape({
              ...addressSchema.fields,
              ...paymentSchema.fields,
            })}
            onSubmit={handleSubmit}
          >
            {({ values }) => (
              <Form className="space-y-6">
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Shipping Address</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name
                      </label>
                      <Field
                        name="fullName"
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <ErrorMessage name="fullName" component="div" className="text-red-600 text-sm mt-1" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <Field
                        name="email"
                        type="email"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <ErrorMessage name="email" component="div" className="text-red-600 text-sm mt-1" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                      <Field
                        name="phone"
                        type="tel"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <ErrorMessage name="phone" component="div" className="text-red-600 text-sm mt-1" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                      <Field
                        name="country"
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <ErrorMessage name="country" component="div" className="text-red-600 text-sm mt-1" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                      <Field
                        name="address"
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <ErrorMessage name="address" component="div" className="text-red-600 text-sm mt-1" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                      <Field
                        name="city"
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <ErrorMessage name="city" component="div" className="text-red-600 text-sm mt-1" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                      <Field
                        name="state"
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <ErrorMessage name="state" component="div" className="text-red-600 text-sm mt-1" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
                      <Field
                        name="zipCode"
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                      />
                      <ErrorMessage name="zipCode" component="div" className="text-red-600 text-sm mt-1" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Method</h2>
                  <div className="space-y-3 mb-4">
                    {(['credit-card', 'debit-card', 'paypal', 'cash-on-delivery'] as PaymentMethodType[]).map((method) => (
                      <label key={method} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                        <Field
                          type="radio"
                          name="paymentMethod"
                          value={method}
                          className="w-4 h-4 text-indigo-600"
                        />
                        <span className="text-gray-700 capitalize font-medium">
                          {method.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                        </span>
                      </label>
                    ))}
                  </div>
                  <ErrorMessage name="paymentMethod" component="div" className="text-red-600 text-sm mb-4" />

                  {(values.paymentMethod === 'credit-card' || values.paymentMethod === 'debit-card') && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Card Number
                        </label>
                        <Field
                          name="cardNumber"
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                        />
                        <ErrorMessage name="cardNumber" component="div" className="text-red-600 text-sm mt-1" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Card Holder
                        </label>
                        <Field
                          name="cardHolder"
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                        />
                        <ErrorMessage name="cardHolder" component="div" className="text-red-600 text-sm mt-1" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Expiry Date
                        </label>
                        <Field
                          name="expiryDate"
                          type="text"
                          placeholder="MM/YY"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                        />
                        <ErrorMessage name="expiryDate" component="div" className="text-red-600 text-sm mt-1" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                        <Field
                          name="cvv"
                          type="text"
                          placeholder="123"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
                        />
                        <ErrorMessage name="cvv" component="div" className="text-red-600 text-sm mt-1" />
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 active:bg-indigo-800 transition-all duration-200 font-semibold shadow-sm hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Place Order
                </button>
              </Form>
            )}
          </Formik>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-20 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-2 mb-4">
              {state.items.map((item) => (
                <div key={item.product.id} className="flex items-center space-x-2">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{item.product.name}</p>
                    <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 pt-4 space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              {state.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-${state.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-2 mt-2">
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


