const jwt = require('jsonwebtoken');

const isLogin = async (req, res, next) => {

  try {

    const token = req.cookies.adminToken;

    if (!token) {
      return res.redirect('/admin');
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.user_id = decoded.id;

    next();

  } catch (error) {

    res.redirect('/admin');

  }

};


const isLogout = async (req, res, next) => {

  try {

    const token = req.cookies.adminToken;

    if (token) {
      return res.redirect('/admin/home');
    }

    next();

  } catch (error) {
    console.log(error.message);
  }

};

module.exports = {
  isLogin,
  isLogout
};