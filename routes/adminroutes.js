const express = require('express');

// categories model 

const categorymodel = require('../model/categories');

const router = express.Router();

// add category

router.post('/addcategory', async (req, res) => {
    const { name, slug, description = '', parent = '', status = 'active' } = req.body;
    try {
        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({ sts: 1, message: 'Category name is required' });
        }
        if (typeof slug !== 'string' || !slug.trim()) {
            return res.status(400).json({ sts: 1, message: 'Category slug is required' });
        }
        if (!['active', 'draft'].includes(status)) {
            return res.status(400).json({ sts: 1, message: 'Invalid category status' });
        }

        const normalizedSlug = slug.trim().toLowerCase();
        const existingCategory = await categorymodel.findOne({ slug: normalizedSlug });
        if (existingCategory) {
            return res.status(409).json({ sts: 1, message: 'A category with this slug already exists' });
        }

        const savedCategory = await categorymodel.create({
            name: name.trim(),
            slug: normalizedSlug,
            description: typeof description === 'string' ? description.trim() : '',
            parent: typeof parent === 'string' ? parent.trim() : '',
            status,
        });

        res.status(201).json({ sts: 0, message: 'Category added Successfully', category: savedCategory });

    } catch (error) {
        res.status(500).json({ sts: 1, message: error.message || 'Unable to add category' });
    }
})

// fetch category 

router.get('/categories', async (req, res) => {
    try {
        const categories = await categorymodel.find({}).sort({ createdAt: -1, name: 1 });
        res.status(200).json({ sts: 0, categories });
    } catch (error) {
        res.status(500).json({ sts: 1, message: error.message || 'Unable to fetch categories' });
    }
});


// delete category 

router.delete('/deletecategory', async (req, res) => {
    const userId = req.params;
    try {
        const verifyId = await categorymodel.findOneAndDelete(userId);
        res.json({ "sts": 0, "message": "Category Deleted Successfully" });
    } catch (error) {
        res.json(error);
    }
})


module.exports = router;