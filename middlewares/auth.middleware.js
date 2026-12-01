const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  const token = req.headers?.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  let decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (!decoded) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  console.log("Middleware run hua.....");
  console.log(decoded);

  req.user = decoded;

  next();
}

function role(user) {
  return function (req, res, next) {
    console.log(user);
    let isAvailable = user.includes(req.user.role);
    console.log("Data", isAvailable);

    if (!isAvailable) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    next();
  };
}

module.exports = {
  auth,
  role,
};
