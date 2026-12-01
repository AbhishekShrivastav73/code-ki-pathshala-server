const mongoose = require("mongoose");

let postSchema = mongoose.Schema({
  user : {
    type : mongoose.Schema.Types.ObjectId,
    ref : "User"
  },
  title: String,
  content: String,
});

let Post = mongoose.model("Post", postSchema);

module.exports = Post;
