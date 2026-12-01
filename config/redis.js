const { createClient } = require("redis");

const client = createClient({
  username: "default",
  password: "tG1bTZfhdPEqozOgursPlJhvDCqcxzTm",
  socket: {
    host: "matchless-steel-oceanic-85099.db.redis.io",
    port: 10286,
  },
});

client.on("error", (err) => console.log("Redis Client Error", err));

// await client.connect();

// await client.set("foo", "bar");
// const result = await client.get("foo");
// console.log(result); // >>> bar


module.exports = client;