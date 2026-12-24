import { Router } from "express";
import { prisma } from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";
import { resolveEffectiveTier } from "../lib/membership";
import { getFeatureKeysForUser } from "../lib/feature-access";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;

    let user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          id: userId,
          email: req.user!.email,
          name: null,
        },
      });
    }

    const features = await getFeatureKeysForUser(user);

    res.json({
      ...user,
      effectiveTier: resolveEffectiveTier(user.tier, user.tierExpiresAt),
      features,
    });
  } catch (error) {
    console.error("Failed to load profile", error);
    res.status(500).json({ error: "Failed to load profile" });
  }
});

router.put("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    const {
      name,
      birthYear,
      gender,
      height,
      weight,
      targetWeight,
      activityLevel,
      goal,
      dietType,
      allergies,
      dislikedFoods,
      onboardingDone,
    } = req.body;

    const user = await prisma.user.upsert({
      where: { id: userId },
      create: {
        id: userId,
        email: req.user!.email,
        name,
        birthYear,
        gender,
        height,
        weight,
        targetWeight,
        activityLevel,
        goal,
        dietType,
        allergies: allergies ?? [],
        dislikedFoods: dislikedFoods ?? [],
        onboardingDone: onboardingDone ?? false,
      },
      update: {
        ...(name !== undefined && { name }),
        ...(birthYear !== undefined && { birthYear }),
        ...(gender !== undefined && { gender }),
        ...(height !== undefined && { height }),
        ...(weight !== undefined && { weight }),
        ...(targetWeight !== undefined && { targetWeight }),
        ...(activityLevel !== undefined && { activityLevel }),
        ...(goal !== undefined && { goal }),
        ...(dietType !== undefined && { dietType }),
        ...(allergies !== undefined && { allergies }),
        ...(dislikedFoods !== undefined && { dislikedFoods }),
        ...(onboardingDone !== undefined && { onboardingDone }),
      },
    });

    const features = await getFeatureKeysForUser(user);

    res.json({
      ...user,
      effectiveTier: resolveEffectiveTier(user.tier, user.tierExpiresAt),
      features,
    });
  } catch (error) {
    console.error("Failed to update profile", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export default router;
