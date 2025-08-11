const bcrypt = require("bcryptjs");
bcrypt.hash("root_password!", 12).then(console.log);