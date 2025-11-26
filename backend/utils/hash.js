const bcrypt = require("bcrypt");

bcrypt.hash("scola123", 10).then(hash => {
  console.log("HASH =", hash);
});
