const Contact = require('../models/Contact.model');

exports.getAllContacts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      sortBy = 'firstName',
      sortOrder = 'asc',
      category,
      isFavorite,
      tag,
      company,
      city,
      state,
      minCreated,
      maxCreated,
    } = req.query;

    let query = { isDeleted: false };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
      ];
    }

    if (category) query.category = category;
    if (isFavorite !== undefined) query.isFavorite = isFavorite === 'true';
    if (tag) query.tags = { $in: [tag] };
    if (company) query.company = { $regex: company, $options: 'i' };
    if (city) query['address.city'] = { $regex: city, $options: 'i' };
    if (state) query['address.state'] = { $regex: state, $options: 'i' };

    if (minCreated || maxCreated) {
      query.createdAt = {};
      if (minCreated) query.createdAt.$gte = new Date(minCreated);
      if (maxCreated) query.createdAt.$lte = new Date(maxCreated);
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const contacts = await Contact.find(query)
      .sort(sort)
      .limit(limitNum)
      .skip(skip);

    const total = await Contact.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Contacts retrieved successfully',
      data: contacts,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        hasNext: pageNum * limitNum < total,
        hasPrev: pageNum > 1,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getContactById = async (req, res) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      isDeleted: false,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact retrieved successfully',
      data: contact,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.createContact = async (req, res) => {
  try {
    const existingContact = await Contact.findOne({
      $or: [
        { email: req.body.email.toLowerCase() },
        { phone: req.body.phone },
      ],
      isDeleted: false,
    });

    if (existingContact) {
      const duplicateField = existingContact.email === req.body.email.toLowerCase() ? 'Email' : 'Phone';
      return res.status(400).json({
        success: false,
        message: `${duplicateField} already exists. Please use a different ${duplicateField.toLowerCase()}`,
      });
    }

    const contact = await Contact.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Contact created successfully',
      data: contact,
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      return res.status(400).json({
        success: false,
        message: `${field || 'Contact'} already exists`,
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateContact = async (req, res) => {
  try {
    let contact = await Contact.findOne({
      _id: req.params.id,
      isDeleted: false,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    if (req.body.email || req.body.phone) {
      const duplicateQuery = {
        _id: { $ne: req.params.id },
        isDeleted: false,
        $or: [],
      };

      if (req.body.email) {
        duplicateQuery.$or.push({ email: req.body.email.toLowerCase() });
      }
      if (req.body.phone) {
        duplicateQuery.$or.push({ phone: req.body.phone });
      }

      const duplicateContact = await Contact.findOne(duplicateQuery);

      if (duplicateContact) {
        let duplicateField = 'Contact';
        if (req.body.email && duplicateContact.email === req.body.email.toLowerCase()) {
          duplicateField = 'Email';
        } else if (req.body.phone && duplicateContact.phone === req.body.phone) {
          duplicateField = 'Phone';
        }
        return res.status(400).json({
          success: false,
          message: `${duplicateField} already exists`,
        });
      }
    }

    contact = await Contact.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      data: contact,
    });
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0];
      return res.status(400).json({
        success: false,
        message: `${field || 'Contact'} already exists`,
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.permanentDeleteContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact permanently deleted',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.searchContacts = async (req, res) => {
  try {
    const { q = '', field = 'all', limit = 20 } = req.query;

    const query = { isDeleted: false };

    if (q.trim()) {
      const searchRegex = { $regex: q, $options: 'i' };

      if (field === 'all') {
        query.$or = [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { email: searchRegex },
          { phone: searchRegex },
          { company: searchRegex },
        ];
      } else if (['firstName', 'lastName', 'email', 'phone', 'company'].includes(field)) {
        query[field] = searchRegex;
      } else {
        return res.status(400).json({
          success: false,
          message: 'Invalid search field',
        });
      }
    }

    const contacts = await Contact.find(query)
      .limit(parseInt(limit, 10))
      .sort({ firstName: 1 });

    res.status(200).json({
      success: true,
      message: 'Search results retrieved',
      data: contacts,
      count: contacts.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getContactsByTag = async (req, res) => {
  try {
    const { tag } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const query = {
      tags: { $in: [tag] },
      isDeleted: false,
    };

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const contacts = await Contact.find(query)
      .limit(limitNum)
      .skip(skip)
      .sort({ firstName: 1 });

    const total = await Contact.countDocuments(query);

    res.status(200).json({
      success: true,
      message: `Contacts with tag "${tag}" retrieved`,
      data: contacts,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      isDeleted: false,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    contact.isFavorite = !contact.isFavorite;
    await contact.save();

    res.status(200).json({
      success: true,
      message: `Contact ${contact.isFavorite ? 'added to' : 'removed from'} favorites`,
      data: contact,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getContactStats = async (req, res) => {
  try {
    const total = await Contact.countDocuments({ isDeleted: false });
    const favorite = await Contact.countDocuments({ isDeleted: false, isFavorite: true });
    const personal = await Contact.countDocuments({ isDeleted: false, category: 'personal' });
    const professional = await Contact.countDocuments({ isDeleted: false, category: 'professional' });
    const both = await Contact.countDocuments({ isDeleted: false, category: 'both' });

    const tagStats = await Contact.aggregate([
      { $match: { isDeleted: false } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const companyStats = await Contact.aggregate([
      { $match: { isDeleted: false, company: { $nin: [null, ''] } } },
      { $group: { _id: '$company', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const recent = await Contact.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('firstName lastName email phone company');

    res.status(200).json({
      success: true,
      data: {
        total,
        favorite,
        categories: { personal, professional, both },
        tagStats,
        topCompanies: companyStats,
        recent,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getDeletedContacts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const contacts = await Contact.find({ isDeleted: true })
      .limit(limitNum)
      .skip(skip)
      .sort({ updatedAt: -1 });

    const total = await Contact.countDocuments({ isDeleted: true });

    res.status(200).json({
      success: true,
      message: 'Deleted contacts retrieved',
      data: contacts,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.restoreContact = async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { isDeleted: false },
      { new: true }
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact restored successfully',
      data: contact,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.bulkCreateContacts = async (req, res) => {
  try {
    const { contacts } = req.body;

    if (!contacts || !Array.isArray(contacts) || contacts.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of contacts',
      });
    }

    const createdContacts = await Contact.insertMany(contacts);

    res.status(201).json({
      success: true,
      message: `${createdContacts.length} contacts created successfully`,
      data: createdContacts,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate email or phone found',
      });
    }
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};