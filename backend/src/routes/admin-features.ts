import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { FEATURES, FEATURE_LABELS, isFeatureKey } from '../lib/features';
import {
  MEMBERSHIP_TIERS,
  parseMembershipTierList,
} from '../lib/membership';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const rules = await prisma.featureTierAccess.findMany({
      select: { tier: true, feature: true },
    });

    res.json({
      features: FEATURES.map((feature) => ({
        key: feature,
        label: FEATURE_LABELS[feature],
        tiers: MEMBERSHIP_TIERS.filter((tier) =>
          rules.some((rule) => rule.feature === feature && rule.tier === tier)
        ),
      })),
    });
  } catch (error) {
    console.error('Admin feature rules failed', error);
    res.status(500).json({ error: 'Failed to load feature rules' });
  }
});

router.put('/:featureKey', async (req: AuthRequest, res) => {
  try {
    const feature = String(req.params.featureKey);

    if (!isFeatureKey(feature)) {
      return res.status(404).json({ error: 'Unknown feature' });
    }

    const body = req.body as Record<string, unknown> | null;
    const tiers = parseMembershipTierList(body?.tiers);

    if (!tiers) {
      return res.status(400).json({ error: 'Invalid tiers' });
    }

    await prisma.$transaction([
      prisma.featureTierAccess.deleteMany({ where: { feature } }),
      ...tiers.map((tier) =>
        prisma.featureTierAccess.create({
          data: {
            feature,
            tier,
            updatedById: req.user!.id,
            updatedByEmail: req.user!.email,
          },
        })
      ),
    ]);

    res.json({
      key: feature,
      label: FEATURE_LABELS[feature],
      tiers,
    });
  } catch (error) {
    console.error('Admin feature rule update failed', error);
    res.status(500).json({ error: 'Failed to update feature rule' });
  }
});

export default router;