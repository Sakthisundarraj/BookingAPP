import SiteContent from '../models/SiteContent.js';

// Get content by section
export const getContent = async (req, res) => {
    try {
        const { section } = req.params;
        let data = await SiteContent.findOne({ section });

        if (!data) {
            return res.status(200).json({});
        }

        res.json(data.content);
    } catch (error) {
        res.status(500).json({ message: "Error fetching content", error: error.message });
    }
};

// Update content by section
export const updateContent = async (req, res) => {
    try {
        const { section } = req.params;
        const content = req.body;

        const data = await SiteContent.findOneAndUpdate(
            { section },
            { content },
            { new: true, upsert: true }
        );

        res.json(data.content);
    } catch (error) {
        res.status(500).json({ message: "Error updating content", error: error.message });
    }
};

// Get All Content
export const getAllContent = async (req, res) => {
    try {
        const allData = await SiteContent.find({});
        const structuredData = allData.reduce((acc, item) => {
            acc[item.section] = item.content;
            return acc;
        }, {});
        res.json(structuredData);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching all content" });
    }
}
