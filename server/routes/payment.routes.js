import express from 'express';
import isAuth from '../middlewares/isAuth.js';
import { createOrder, verifyPayment } from '../controllers/payment.controller.js';

const paymentRouter = express.Router();

// Create a new order
paymentRouter.post('/create-order', isAuth, createOrder);

// Verify payment after successful transaction
paymentRouter.post('/verify', isAuth, verifyPayment);

export default paymentRouter;
