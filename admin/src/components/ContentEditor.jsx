import React, { useState, useEffect } from "react";
import axios from "axios";
import { Save, Loader } from "lucide-react";

// Use API URL from env or default
const apiUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const DEFAULTS = {
    home: {
        title: "ESCAPE TO \nNATURE'S LAP",
        subtitle: "Experience the serenity of Malnad in our handcrafted homestays. Luxury meets tradition in your private village square.",
        heroImage: "",
    },
    contact: {
        phone: "+91 99019 12345",
        email: "bookings@baannimbus.com",
        address: "Baan Nimbus, Malnad Region,\nKarnataka, India",
    },
    footer: {
        copyrightText: `© ${new Date().getFullYear()} Baan Nimbus. All rights reserved.`,
        facebook: "#",
        instagram: "#",
        twitter: "#",
    }
};

const ContentEditor = () => {
    const [activeTab, setActiveTab] = useState("home");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Store content for all sections
    const [content, setContent] = useState(DEFAULTS);

    // Fetch all content on mount
    useEffect(() => {
        fetchAllContent();
    }, []);

    const fetchAllContent = async () => {
        setLoading(true);
        try {
            // Fetch sections individually or bulk if endpoint exists. 
            // Using individual for now as per controller logic
            const [homeRes, contactRes, footerRes] = await Promise.all([
                axios.get(`${apiUrl}/api/content/home`),
                axios.get(`${apiUrl}/api/content/contact`),
                axios.get(`${apiUrl}/api/content/footer`)
            ]);

            setContent({
                home: { ...DEFAULTS.home, ...(homeRes.data || {}) },
                contact: { ...DEFAULTS.contact, ...(contactRes.data || {}) },
                footer: { ...DEFAULTS.footer, ...(footerRes.data || {}) }
            });
        } catch (error) {
            console.error("Failed to fetch content", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (section, field, value) => {
        setContent(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Save the currently active section
            await axios.put(`${apiUrl}/api/content/${activeTab}`, content[activeTab]);
            alert("Saved successfully!");
        } catch (error) {
            alert("Failed to save content.");
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading content...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:ml-64 font-sans text-gray-800">
            <h1 className="text-3xl font-bold mb-2">Site Content Editor</h1>
            <p className="text-gray-500 mb-8">Manage text and details across your website.</p>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-gray-200 mb-6 overflow-x-auto pb-2">
                {["home", "contact", "footer"].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 font-medium capitalize transition-colors whitespace-nowrap ${activeTab === tab
                                ? "border-b-2 border-green-600 text-green-700"
                                : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        {tab} Page
                    </button>
                ))}
            </div>

            {/* Editor Form */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-3xl animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold capitalize text-green-800">{activeTab} Section</h2>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-green-700 text-white px-5 py-2.5 rounded-xl hover:bg-green-800 transition disabled:opacity-50"
                    >
                        {saving ? <Loader className="animate-spin" size={18} /> : <Save size={18} />}
                        Save Changes
                    </button>
                </div>

                <div className="space-y-6">
                    {activeTab === "home" && (
                        <>
                            <Field label="Hero Title"
                                value={content.home.title}
                                onChange={v => handleChange("home", "title", v)}
                                placeholder="e.g. Escape to Nature's Lap"
                            />
                            <Field label="Hero Subtitle"
                                value={content.home.subtitle}
                                onChange={v => handleChange("home", "subtitle", v)}
                                type="textarea"
                                placeholder="Description text..."
                            />
                            {/* Would separate Image uploader in real scenario */}
                            <Field label="Hero Image URL"
                                value={content.home.heroImage}
                                onChange={v => handleChange("home", "heroImage", v)}
                                placeholder="https://..."
                            />
                        </>
                    )}

                    {activeTab === "contact" && (
                        <>
                            <Field label="Phone Number"
                                value={content.contact.phone}
                                onChange={v => handleChange("contact", "phone", v)}
                                placeholder="+91 ..."
                            />
                            <Field label="Email Address"
                                value={content.contact.email}
                                onChange={v => handleChange("contact", "email", v)}
                                placeholder="info@..."
                            />
                            <Field label="Physical Address"
                                value={content.contact.address}
                                type="textarea"
                                onChange={v => handleChange("contact", "address", v)}
                                placeholder="Full address..."
                            />
                        </>
                    )}

                    {activeTab === "footer" && (
                        <>
                            <Field label="Copyright Text"
                                value={content.footer.copyrightText}
                                onChange={v => handleChange("footer", "copyrightText", v)}
                                placeholder="© 2024..."
                            />
                            <Field label="Facebook Link"
                                value={content.footer.facebook}
                                onChange={v => handleChange("footer", "facebook", v)}
                            />
                            <Field label="Instagram Link"
                                value={content.footer.instagram}
                                onChange={v => handleChange("footer", "instagram", v)}
                            />
                            <Field label="Twitter Link"
                                value={content.footer.twitter}
                                onChange={v => handleChange("footer", "twitter", v)}
                            />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

// Helper Field Component
const Field = ({ label, value, onChange, type = "text", placeholder }) => (
    <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
        {type === "textarea" ? (
            <textarea
                className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-green-100 focus:border-green-500 outline-none transition"
                rows="4"
                value={value || ""}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
            />
        ) : (
            <input
                type={type}
                className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-green-100 focus:border-green-500 outline-none transition"
                value={value || ""}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
            />
        )}
    </div>
);

export default ContentEditor;
