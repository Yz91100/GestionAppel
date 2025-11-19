const bcrypt = require("bcrypt");

bcrypt.hash("azerty", 10).then(hash => {
  console.log("HASH =", hash);
});
