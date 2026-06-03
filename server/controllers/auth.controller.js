// This file contains the authentication controller functions for handling Google authentication and logout. It imports the necessary modules and defines two main functions: GoogleAuth for handling Google login and logOut for handling user logout. The GoogleAuth function checks if a user with the provided email exists in the database, creates a new user if not, generates a token, and sets it as a cookie. The logOut function clears the token cookie to log the user out. Both functions handle errors and return appropriate responses.

import genToken from '../config/token.js';
import User from '../models/user.model.js';

// Login function for Google authentication
// This function handles the Google authentication process. It receives the user's name and email from the request body, checks if a user with the provided email already exists in the database, and creates a new user if it doesn't exist. Then, it generates a token for the user and sets it as a cookie in the response. Finally, it returns the user information and token in the response. If any errors occur during this process, it catches the error and returns an appropriate error message.
export const GoogleAuth = async (req, res) => {
  try {
    const { name, email } = req.body;
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name,
        email,
      });
    }
    const token = await genToken(user._id);
    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json({ user, token });
  } catch (error) {
    console.error('GoogleAuth error details:', error);
    return res.status(500).json({
      message: `Google auth error: ${error.message}`,
    });
  }
};

// Logout function to clear the token cookie
// This function clears the "token" cookie from the client's browser, effectively logging the user out. It sends a success message if the operation is successful, or an error message if there is an issue during the logout process.

export const logOut = async (req, res) => {
  try {
    res.clearCookie('token');
    return res.status(200).json({
      message: 'Logout successfully',
    });
  } catch (error) {
    return res.status(500).json({
      message: `Logout error ${error}`,
    });
  }
};
