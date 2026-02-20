import mongoose from "mongoose";

const SiteContentSchema = new mongoose.Schema({
    section: {
        type: String,
        required: true,
        unique: true, // e.g., 'home_hero', 'contact_info', 'footer'
    },
    content: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
}, { timestamps: true });

export default mongoose.model('SiteContent', SiteContentSchema);
