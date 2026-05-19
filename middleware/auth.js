const jwt = require('jsonwebtoken');

const isLogin = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.redirect('/login');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user_id = decoded.id;

    next();
  } catch (error) {
    return res.redirect('/login');
  }
};

const isLogout = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return next();
  }

  try {
    jwt.verify(token, process.env.JWT_SECRET);
    return res.redirect('/home');
  } catch (error) {
    return next();
  }
};

module.exports = {
  isLogin,
  isLogout
};