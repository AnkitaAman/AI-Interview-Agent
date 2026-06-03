import jwt from 'jsonwebtoken';

// Middleware to check if the user is authenticated by verifying the JWT token
const isAuth = async (req, res, next) => {
  // This try block will attempt to verify the JWT token from either the Authorization header or cookies and will handle any errors that may occur during the process.
  try {
    const bearerToken = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null;
    let { token } = req.cookies;
    token = token || bearerToken;
    if (!token) {
      return res.status(401).json({ message: 'Unauthorized: token missing' });
    }
    const verifyToken = jwt.verify(token, process.env.JWT_SECRET);
    if (!verifyToken) {
      return res.status(401).json({ message: 'Unauthorized: invalid token' });
    }
    req.userId = verifyToken.userId;
    next();
  } catch (error) {
    // This catch block will handle specific JWT errors such as token expiration and invalid tokens, returning a 401 Unauthorized status with an appropriate message. For any other unexpected errors, it will return a 500 Internal Server Error status with the error message.
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Unauthorized: token expired or invalid' });
    }
    return res.status(500).json({
      message: `isAuth error ${error.message}`,
    });
  }
};

export default isAuth;
