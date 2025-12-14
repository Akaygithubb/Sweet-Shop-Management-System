import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { prisma } from "../prisma";
import { body, validationResult } from "express-validator"; // Using express-validator for validation

const router = Router();

// Register Route with Validation
router.post(
  "/register",
  // Validation Middleware
  body("email").isEmail().withMessage("Invalid email format"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
  async (req, res) => {
    // Handle validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, role } = req.body;

    try {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(409).json({ message: "Email already exists" });
      }

      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create a new user in the database
      await prisma.user.create({ data: { email, password: hashedPassword, role } });

      return res.status(201).send();
    } catch (error) {
      console.error("Error during registration:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  }
);

// Login Route with Validation
router.post(
  "/login",
  // Validation Middleware
  body("email").isEmail().withMessage("Invalid email format"),
  body("password").notEmpty().withMessage("Password is required"),
  async (req, res) => {
    // Handle validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      // Check if the user exists in the database
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Compare the provided password with the hashed password in the database
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Generate JWT token
      const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        {
          expiresIn: "1h", // Token expiration set to 1 hour
        }
      );

      // Send the token in the response
      return res.status(200).json({ token });
    } catch (error) {
      console.error("Error during login:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  }
);

export default router;
