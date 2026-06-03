// This file contains the authentication controller functions for handling Google authentication and logout. It imports the necessary modules and defines two main functions: GoogleAuth for handling Google login and logOut for handling user logout. The GoogleAuth function exchanges an OAuth code for tokens, verifies the ID token, upserts the user, generates a JWT, and returns it in the response. The logOut function clears the token cookie to log the user out. Both functions handle errors and return appropriate responses.

import { OAuth2Client } from 'google-auth-library';
import genToken from '../config/token.js';
import User from '../models/user.model.js';

const getAllowedRedirectUris = () =>
  [
    ...(process.env.FRONTEND_URL || '')
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean),
    'https://ai-interview-agent-five.vercel.app',
    'http://localhost:5173',
    'http://localhost:5174',
  ].filter(Boolean);

const resolveRedirectUri = (candidate) => {
  const allowedRedirectUris = getAllowedRedirectUris();
  if (candidate && allowedRedirectUris.includes(candidate)) {
    return candidate;
  }
  return allowedRedirectUris[0];
};

// Login function for Google authentication
// This function handles the Google authentication process. It receives an OAuth code from the client, exchanges it for tokens, verifies the ID token, and upserts the user record. Then, it generates a token for the user and sets it as a cookie in the response. Finally, it returns the user information and token in the response. If any errors occur during this process, it catches the error and returns an appropriate error message.
export const GoogleAuth = async (req, res) => {
  try {
    const { code, redirectUri } = req.body;
    if (!code) {
      return res.status(400).json({ message: 'Missing Google auth code.' });
    }

    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!googleClientId || !googleClientSecret) {
      return res.status(500).json({ message: 'Google OAuth server configuration missing.' });
    }

    const resolvedRedirectUri = resolveRedirectUri(redirectUri);
    if (!resolvedRedirectUri) {
      return res.status(400).json({ message: 'Invalid redirect URI.' });
    }

    const oauthClient = new OAuth2Client(googleClientId, googleClientSecret, resolvedRedirectUri);
    const { tokens } = await oauthClient.getToken({
      code,
      redirect_uri: resolvedRedirectUri,
    });

    if (!tokens?.id_token) {
      return res.status(401).json({ message: 'Google auth failed: missing ID token.' });
    }

    const ticket = await oauthClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: googleClientId,
    });
    const payload = ticket.getPayload();
    const email = payload?.email;
    const name = payload?.name || payload?.given_name || 'User';
    if (!email) {
      return res.status(401).json({ message: 'Google auth failed: email not available.' });
    }
    if (payload?.email_verified === false) {
      return res.status(401).json({ message: 'Google auth failed: email not verified.' });
    }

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
