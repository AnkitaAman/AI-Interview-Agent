// This file defines the routes for authentication-related operations, such as logging in with Google and logging out. It imports the necessary controller functions from the auth.controller.js file and sets up the routes using Express Router. The routes are then exported for use in the main application.

import express from 'express';
import { GoogleAuth, logOut } from '../controllers/auth.controller.js';

const authRouter = express.Router();

// Route for Google authentication
// post request to /google will trigger the GoogleAuth function in the controller, which handles the authentication logic and token generation
authRouter.post('/google', GoogleAuth);

// Route for logging out
// get request to /logout will clear the token cookie and log the user out
authRouter.get('/logout', logOut);

export default authRouter;
