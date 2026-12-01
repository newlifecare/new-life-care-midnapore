import { TestItem } from '../models/model.test.js';
import { syncTestsFromLIS, getSyncStatus } from '../utils/scheduler.sync.js';

/**
 * Sync initial live test catalog from LIS if MongoDB is empty
 */
export const seedDefaultTests = async () => {
  try {
    // Always purge any legacy mock items
    await TestItem.deleteMany({ source: 'mock' }).catch(() => {});
    const count = await TestItem.countDocuments().catch(() => 0);
    if (count === 0) {
      console.log('🧪 Test catalog empty — triggering live LIS sync...');
      await syncTestsFromLIS().catch((err) => console.warn('LIS initial sync warning:', err.message));
    }
  } catch (error) {
    console.warn('⚠️ seedDefaultTests warning:', error.message);
  }
};

/**
 * GET /api/tests
 * Returns strictly live MongoDB / LIS-synced tests (never hardcoded mock tests).
 */
export const getTestCatalog = async (req, res) => {
  try {
    const { category, type, search } = req.query;

    const filter = { source: { $ne: 'mock' } };

    if (type && type.toLowerCase() !== 'all') {
      filter.testType = new RegExp(`^${type}$`, 'i');
    }

    if (category && category.toLowerCase() !== 'all') {
      filter.category = new RegExp(`^${category}$`, 'i');
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: new RegExp(escaped, 'i') },
        { testCode: new RegExp(escaped, 'i') },
        { deptName: new RegExp(escaped, 'i') },
      ];
    }

    let dbTests = await TestItem.find(filter).sort({ price: -1, name: 1 }).lean();

    // If database has 0 non-mock items, trigger live sync from LIS
    if (dbTests.length === 0 && (!search || search.length < 2)) {
      try {
        await syncTestsFromLIS();
        dbTests = await TestItem.find(filter).sort({ price: -1, name: 1 }).lean();
      } catch (_) {}
    }

    const formatted = dbTests.map((t) => ({
      _id: t._id,
      id: t.testCode || t._id,
      testCode: t.testCode,
      name: t.name,
      price: Number(t.price) || 0,
      category: t.category,
      type: t.testType || (t.isPackage ? 'Package' : 'Test'),
      Type: t.testType || (t.isPackage ? 'Package' : 'Test'),
      deptName: t.deptName || '',
      status: t.status || 'Active',
      turnaround: t.turnaround || 'Same Day',
      sampleType: t.sampleType || 'Blood',
      description: t.description || '',
      includes: t.includes || [],
      isPackage: Boolean(t.isPackage),
    }));

    return res.json({
      success: true,
      count: formatted.length,
      data: formatted,
      source: 'database',
    });
  } catch (error) {
    console.error('[getTestCatalog] Error:', error);
    return res.status(500).json({ success: false, message: 'Error fetching test catalog' });
  }
};

/**
 * GET /api/tests/packages
 * Returns strictly live Profiles and Packages from MongoDB (never hardcoded packages).
 */
export const getHealthPackages = async (req, res) => {
  try {
    const filter = {
      source: { $ne: 'mock' },
      $or: [{ isPackage: true }, { testType: 'Package' }, { testType: 'Profile' }],
    };

    const pkgs = await TestItem.find(filter).sort({ price: -1, name: 1 }).lean();

    return res.json({
      success: true,
      count: pkgs.length,
      data: pkgs.map((p) => ({
        _id: p._id,
        id: p.testCode || p._id,
        testCode: p.testCode,
        name: p.name,
        price: Number(p.price) || 0,
        category: p.category || 'Packages',
        deptName: p.deptName || '',
        description: p.description || '',
        tests: p.includes && p.includes.length > 0 ? p.includes : [],
        type: p.testType || 'Package',
        Type: p.testType || 'Package',
      })),
      source: 'database',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error fetching packages' });
  }
};

/**
 * POST /api/tests/sync (Admin only)
 */
export const triggerManualSync = async (req, res) => {
  try {
    const result = await syncTestsFromLIS();
    return res.json({
      success: true,
      message: result.message,
      data: result,
      status: getSyncStatus(),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getSyncInfo = (req, res) => {
  return res.json({ success: true, data: getSyncStatus() });
};

export const createTestItem = async (req, res) => {
  try {
    const { name, category, price, testType, deptName } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Test name is required' });
    }
    const testCode = req.body.testCode || `T_${Date.now().toString(36).toUpperCase()}`;
    const item = new TestItem({
      ...req.body,
      testCode,
      category: category || 'Pathology',
      price: Number(price) || 0,
      testType: testType || 'Test',
      deptName: deptName || '',
      source: 'manual',
    });
    await item.save();
    return res.status(201).json({ success: true, data: item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTestItem = async (req, res) => {
  try {
    const item = await TestItem.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastSyncedAt: new Date() },
      { new: true }
    );
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    return res.json({ success: true, data: item });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTestItem = async (req, res) => {
  try {
    await TestItem.findByIdAndDelete(req.params.id);
    return res.json({ success: true, message: 'Deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
