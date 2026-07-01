# Backend Bug Report & Resolution Guide

This document lists all the syntax, logic, routing, and control-flow errors found in the Node.js backend and explains how they were resolved.

---

## 1. server.js

### Bug 1: Uncalled Database Connection Function
* **Original Code:**
  ```javascript
  connectDB;
  ```
* **Why it failed:** This merely references the function object without invoking it. The backend would run, but it would never attempt to connect to MongoDB.
* **Fix applied:** Added parentheses to execute the function.
  ```javascript
  connectDB();
  ```

### Bug 2: Missing Route Leading Slashes
* **Original Code:**
  ```javascript
  app.use("api/auth", require("./Routes/AuthRoutes"));
  app.use("api/students", require("./Routes/studentRoutes"));
  ```
* **Why it failed:** Express route prefixes must begin with a leading slash `/` to register and match incoming HTTP request paths correctly.
* **Fix applied:** Added leading slashes to routes.
  ```javascript
  app.use("/api/auth", require("./Routes/AuthRoutes"));
  app.use("/api/students", require("./Routes/studentRoutes"));
  ```

### Bug 3: Casing Mismatch on PORT Variable
* **Original Code:**
  ```javascript
  const port = process.env.PORT || 5000;
  app.listen(PORT, () => {
      console.log(`server is running at ${PORT}`);
  });
  ```
* **Why it failed:** JavaScript is case-sensitive. The server defined the port as lowercase `port` but referenced it as uppercase `PORT`, throwing a `ReferenceError: PORT is not defined` and crashing the server.
* **Fix applied:** Capitalized the initial variable definition.
  ```javascript
  const PORT = process.env.PORT || 5000;
  ```

---

## 2. Middleware/authMiddleware.js

### Bug 1: Incorrect Model Casing in Path
* **Original Code:**
  ```javascript
  const User = require("../Models/user");
  ```
* **Why it failed:** The user model file is named `User.js` with a capital `U`. Path mismatch can fail to import in case-sensitive server environments.
* **Fix applied:** Changed path to capital `User`.
  ```javascript
  const User = require("../Models/User");
  ```

### Bug 2: Typo in String Method
* **Original Code:**
  ```javascript
  req.headers.authorization.startwith("bearer")
  ```
* **Why it failed:** `startwith` is a typo. The standard JavaScript String method is `startsWith`.
* **Fix applied:** Corrected the spelling to `startsWith` and standard Bearer casing.
  ```javascript
  req.headers.authorization.startsWith("Bearer")
  ```

### Bug 3: Typo and Incorrect Splitting of Authorization Header
* **Original Code:**
  ```javascript
  token = req.header.authorization.spilt("")[1]
  ```
* **Why it failed:**
  1. `req.header` was used instead of `req.headers`.
  2. `spilt` is a typo for `split`.
  3. Splitting by an empty string `""` splits the header character-by-character instead of by spaces, destroying the ability to retrieve the token string.
* **Fix applied:** Used `req.headers.authorization`, corrected to `split(" ")`, and added array index `[1]`.
  ```javascript
  token = req.headers.authorization.split(" ")[1];
  ```

### Bug 4: Missing next() Callback
* **Original Code:**
  ```javascript
  req.user = await User.findById(decoded.id).select("-password");
  ```
* **Why it failed:** When verification succeeded, the middleware never called `next()`. The backend request would hang indefinitely, and the controller endpoint would never execute.
* **Fix applied:** Added the `next()` callback.
  ```javascript
  req.user = await User.findById(decoded.id).select("-password");
  next();
  ```

### Bug 5: Missing Token Request Hanging
* **Original Code:**
  ```javascript
  if (!token) {
      return res.status(401).json({
          message: "not auuuuuuth"
      });
  }
  ```
* **Why it failed:** This check was inside the main authorization checking block. If `authorization` headers were not provided at all, the check was skipped entirely, and the request hung without returning a response or proceeding.
* **Fix applied:** Extracted token-existence check to run independently when `token` is absent, returning a standard `401 Unauthorized` response.

---

## 3. Controllers/StudentController.js

### Bug 1: Nested Function Scope for updateStudent
* **Original Code:**
  ```javascript
  const addStudent = async (req, res) => {
      try {
          // ...
      } catch(error) {
          // ...
      }

      const updateStudent = async (req, res) => { ... }
  }
  ```
* **Why it failed:** The curly braces for the `addStudent` function didn't close until after `updateStudent` was defined. `updateStudent` was locally scoped inside `addStudent` and could not be exported or run.
* **Fix applied:** Restructured bracket scopes to define all controllers at the module level.

### Bug 2: Typo in Response Rendering Method & Variable Name
* **Original Code:**
  ```javascript
  res.join(Student);
  ```
* **Why it failed:**
  1. Express responses use `res.json()`, not `res.join()`.
  2. `Student` (capitalized) refers to the mongoose model constructor rather than the array of student records fetched.
* **Fix applied:** Changed to `res.json(Students)`.
  ```javascript
  res.json(Students);
  ```

### Bug 3: Incorrect Validation Syntax
* **Original Code:**
  ```javascript
  if (name & age & course & phno & city === "")
  ```
* **Why it failed:** In JavaScript, the bitwise operator `&` evaluates expressions numerically. The expression evaluates to a bitwise value compared against `""` which does not work for string validations.
* **Fix applied:** Replaced with standard logical OR assertions.
  ```javascript
  if (!name || !age || !course || !phno || !city)
  ```

---

## 4. Routes/studentRoutes.js

### Bug 1: Typo in Router Initialization
* **Original Code:**
  ```javascript
  const router = express.router;
  ```
* **Why it failed:** Express routers are initialized with `express.Router()` (capital R, invoked as a function).
* **Fix applied:** Changed to:
  ```javascript
  const router = express.Router();
  ```

### Bug 2: Mismatched Imported Functions
* **Original Code:**
  ```javascript
  const {
      getStudents,
      addStudents,
      updateStudents,
      deleteStudents,
  } = require("../Controllers/StudentController");
  ```
* **Why it failed:** The controller exports the singular function names (`addStudent`, `updateStudent`, `deleteStudent`), meaning the plural imports evaluated to `undefined`.
* **Fix applied:** Corrected the destructured imports to match the controller exports.
  ```javascript
  const {
      getStudents,
      addStudent,
      updateStudent,
      deleteStudent,
  } = require("../Controllers/StudentController");
  ```

### Bug 3: Incorrect Routes & HTTP Verbs for Edit and Delete
* **Original Code:**
  ```javascript
  router.post("/", protect, addStudents);
  router.post("/", protect, updateStudents);
  router.post("/", protect, deleteStudents);
  ```
* **Why it failed:** All actions were mapped to `/` with `POST`, creating routing conflicts. Furthermore, the update and delete logic couldn't receive the student `id` because there was no parameter field (e.g., `/:id`) in the path.
* **Fix applied:** Modified routes to match REST standards using `PUT` and `DELETE` with ID parameters:
  ```javascript
  router.post("/", protect, addStudent);
  router.put("/:id", protect, updateStudent);
  router.delete("/:id", protect, deleteStudent);
  ```

### Bug 4: Missing Router Export
* **Original Code:** No exports at the end of the file.
* **Why it failed:** `server.js` imported the student routes via `require("./Routes/studentRoutes")`. Without an export, Express was loading an empty object, causing it to crash with `TypeError: router.use() requires a middleware function but got a Object`.
* **Fix applied:** Added the router export statement.
  ```javascript
  module.exports = router;
  ```
