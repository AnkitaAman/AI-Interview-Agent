import User from '../models/user.model.js';

export const getCurrentUser = async (req, res) => {
  try {
    // Getting userId from request object
    // userId was added in req by isAuth middleware
    const userId = req.userId;

    // Finding user in database using userId
    const user = await User.findById(userId);

    // If user is not found in database
    if (!user) {
      return res.status(404).json({
        message: 'user does not found',
      });
    }

    // If user found successfully
    // Sending user data in response
    return res.status(200).json(user);
  } catch (error) {
    // If any server error occurs
    return res.status(500).json({
      message: `failed to get current user: ${error.message}`,
    });
  }
};
