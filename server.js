require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const connectDB = require("./config/mongodb");
const User = require("./models/user.model");
const Post = require("./models/post.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { auth, role } = require("./middlewares/auth.middleware");
const { rateLimit } = require("express-rate-limit");
const compression = require("compression");
const client = require("./config/redis");
const app = express();

let limiter = rateLimit({
  windowMs: 1000,
  limit: 10,
  message: "Bhot req bhej diye bde bhai",
});

client
  .connect()
  .then(() => {
    console.log("Connected to redis");
  })
  .catch((er) => {
    console.log(er);
  });

// app.use(middleware)
app.use(compression());
app.use(limiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", auth, function (req, res) {
  res.status(200).json({
    message: "Server is Running",
    user: req.user,
  });
});

app.get("/users", async function (req, res) {
  // Redis me dhundho
  let cached = await client.get("users");

  if (cached) {
    return res.json({
      isCached: true,
      message: "All users",
      users : JSON.parse(cached)
    });
  }

  let users = await User.find();
  // redis me store kro agr nhi hai to

  await client.set("users", JSON.stringify(users));

  //response bhej do
  res.json({
    isCached: false,
    message: "All users",
    users,
  });
});

app.post("/auth/register", async function (req, res) {
  try {
    let salt = await bcrypt.genSalt(10);
    let hashedPassword = await bcrypt.hash(req.body.password, salt);

    let createdUser = await User.create({
      username: req.body.username,
      email: req.body.email,
      password: hashedPassword,
      role: req.body.role,
    });

    res.status(200).json({
      message: "User Created",
      user: createdUser,
    });
  } catch (err) {
    console.log(err);
  }
});

app.post("/auth/login", async function (req, res) {
  try {
    const { email, password } = req.body;

    let user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid Credentials",
      });
    }

    let isMatched = await bcrypt.compare(password, user.password);

    if (!isMatched) {
      return res.status(401).json({
        message: "Invalid Credentials",
      });
    }

    let payload = {
      _id: user._id,
      email: user.email,
      role: user.role,
    };

    let token = jwt.sign(payload, process.env.JWT_SECRET);

    res.status(200).json({
      message: "User Logged In",
      user,
      token,
    });
  } catch (err) {
    console.log(err);
  }
});

app.post("/post", auth, async function (req, res) {
  try {
    let { _id } = req.user;
    let { title, content } = req.body;

    let isValid = mongoose.isValidObjectId(_id);

    if (!isValid) {
      return res.status(400).json({
        message: "Invalid User Id",
      });
    }

    let user = await User.findById(_id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const post = await Post.create({
      user: _id,
      title,
      content,
    });

    res.status(200).json({
      message: "Post Created",
      post,
    });
  } catch (err) {
    console.log(err);
  }
});

app.get("/post/", auth, async function (req, res) {
  let { _id } = req.user;

  let isValid = mongoose.isValidObjectId(_id);

  if (!isValid) {
    return res.status(400).json({
      message: "Invalid User Id",
    });
  }

  let allPosts = await Post.find({ user: _id })
    .populate("user", "-password")
    .select("-content");

  res.status(200).json({
    message: "All Posts",
    posts: allPosts,
  });
});

app.listen(process.env.PORT, () => {
  console.log("Server is running on port 3000");
  connectDB();
});

// AUTHENTICATION = Apne user ko phehchano ya apne new user ka swagat - 50%
// AUTHORIZATION = tells about the power of a specific user

// username,password,email

// BCRYPTJS

// Middleware - Ye bhi ek function hai jiske andar 3 parameters hote hai
// req,res,next

// RBAC -Role based access system

// admin
// Sellers
// Customer

// .env = Environment variables



// SERVER - COMPUTER/LAPTOP -- RENDER => GIT AND GITHUB