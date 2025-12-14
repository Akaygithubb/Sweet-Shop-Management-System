import { Router, Request, Response } from "express";
import authMiddleware from "../middleware/auth"; // JWT middleware
import { prisma } from "../prisma";
import jwt from "jsonwebtoken"; // Add for JWT verification

const router = Router();

// 1. List all sweets
router.get("/sweets", authMiddleware, async (req: Request, res: Response) => {
  try {
    const sweets = await prisma.sweet.findMany();
    return res.json(sweets);
  } catch (error) {
    console.error("Error fetching sweets:", error);
    return res.status(500).json({ message: "Failed to fetch sweets" });
  }
});

// 2. Search sweets by name, category, or price range
router.get("/sweets/search", authMiddleware, async (req: Request, res: Response) => {
  const { name, category, minPrice, maxPrice } = req.query as Record<string, string | undefined>;

  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    return res.status(400).json({ message: "Min price cannot be greater than max price" });
  }

  try {
    const sweets = await prisma.sweet.findMany({
      where: {
        name: { contains: name ?? "" },
        category: { contains: category ?? "" },
        price: {
          gte: minPrice ? Number(minPrice) : undefined,
          lte: maxPrice ? Number(maxPrice) : undefined,
        },
      },
    });
    return res.json(sweets);
  } catch (error) {
    console.error("Error searching sweets:", error);
    return res.status(500).json({ message: "Failed to search sweets" });
  }
});

// 3. Add a new sweet
router.post("/sweets", authMiddleware, async (req: Request, res: Response) => {
  const { name, category, price, quantity, image } = req.body;
  const user = req.user as any; // Get the user from the token

  // Check if the user is an admin
  if (user?.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: You are not authorized to add sweets" });
  }

  if (!name || !category || price == null || quantity == null) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const newSweet = await prisma.sweet.create({
      data: {
        name,
        category,
        price: Number(price),
        quantity: Number(quantity),
        image: image ?? null,
      },
    });

    return res.status(201).json(newSweet);
  } catch (error) {
    console.error("Error adding sweet:", error);
    return res.status(500).json({ message: "Failed to add sweet" });
  }
});

// 4. Update a sweet's details
router.put("/sweets/:id", authMiddleware, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, category, price, quantity, image } = req.body as Record<string, any>;

  try {
    const existing = await prisma.sweet.findUnique({ where: { id: Number(id) } });
    if (!existing) return res.status(404).json({ message: "Sweet not found" });

    const updatedSweet = await prisma.sweet.update({
      where: { id: Number(id) },
      data: {
        name: name ?? existing.name,
        category: category ?? existing.category,
        price: price != null ? Number(price) : existing.price,
        quantity: quantity != null ? Number(quantity) : existing.quantity,
        image: image !== undefined ? image : existing.image,
      },
    });

    return res.json(updatedSweet);
  } catch (error) {
    console.error("Error updating sweet:", error);
    return res.status(500).json({ message: "Failed to update sweet" });
  }
});

// 5. Delete a sweet (Admin-only)
router.delete("/sweets/:id", authMiddleware, async (req: Request, res: Response) => {
  const { id } = req.params;

  const user = req.user as any;
  if (user?.role !== "ADMIN") {
    return res.status(403).json({ message: "Unauthorized to delete sweets" });
  }

  try {
    const existing = await prisma.sweet.findUnique({ where: { id: Number(id) } });
    if (!existing) return res.status(404).json({ message: "Sweet not found" });

    await prisma.sweet.delete({ where: { id: Number(id) } });

    return res.status(204).send(); // No content on successful delete
  } catch (error) {
    console.error("Error deleting sweet:", error);
    return res.status(500).json({ message: "Failed to delete sweet" });
  }
});

// 6. Purchase a sweet (Decrease quantity)
router.post("/sweets/:id/purchase", authMiddleware, async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const sweet = await prisma.sweet.findUnique({ where: { id: Number(id) } });

    if (!sweet) return res.status(404).json({ message: "Sweet not found" });
    if (sweet.quantity <= 0) return res.status(400).json({ message: "Sweet is out of stock" });

    // Decrease quantity by 1
    const updatedSweet = await prisma.sweet.update({
      where: { id: Number(id) },
      data: { quantity: sweet.quantity - 1 },
    });

    return res.status(200).json(updatedSweet);
  } catch (error) {
    console.error("Error purchasing sweet:", error);
    return res.status(500).json({ message: "Failed to purchase sweet" });
  }
});

// 7. Restock a sweet (Increase quantity, Admin-only)
router.post("/sweets/:id/restock", authMiddleware, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { quantity } = req.body as { quantity?: number };

  const user = req.user as any;
  if (user?.role !== "ADMIN") {
    return res.status(403).json({ message: "Unauthorized to restock sweets" });
  }

  if (quantity == null || Number(quantity) <= 0) {
    return res.status(400).json({ message: "Invalid quantity" });
  }

  try {
    const existing = await prisma.sweet.findUnique({ where: { id: Number(id) } });
    if (!existing) return res.status(404).json({ message: "Sweet not found" });

    const updatedSweet = await prisma.sweet.update({
      where: { id: Number(id) },
      data: { quantity: { increment: Number(quantity) } },
    });

    return res.status(200).json(updatedSweet);
  } catch (error) {
    console.error("Error restocking sweet:", error);
    return res.status(500).json({ message: "Failed to restock sweet" });
  }
});

export default router;
