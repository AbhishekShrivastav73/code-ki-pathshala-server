const mongoose = require("mongoose");



let userSchema = mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: String,
  role : {
    type : String,
    enum : ['admin','seller','customer'],
    default : 'customer'
  }
});


const User = mongoose.model("User", userSchema);

module.exports = User;
