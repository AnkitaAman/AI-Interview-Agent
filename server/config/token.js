// This module generates a JWT token for a given user ID, which can be used for authentication in the application. The token is signed with a secret key and has an expiration time of 7 days.

import jwt from 'jsonwebtoken';

// This function takes a user ID as input and generates a JWT token. It uses the `jsonwebtoken` library to create the token, signing it with a secret key stored in the environment variable `JWT_SECRET`. The token is set to expire in 7 days. If there is an error during token generation, it logs the error and throws a new error indicating that the token could not be generated.
// The generated token can be used for authenticating API requests by including it in the Authorization header of the request. The server can then verify the token to ensure that the request is coming from an authenticated user.

const genToken = async (userId) => {
  try {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });
    return token;
  } catch (error) {
    console.log('Token generation error:', error);
    throw new Error('Could not generate token');
  }
};

export default genToken;
