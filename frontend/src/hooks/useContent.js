import { useState, useEffect } from 'react';
import axios from 'axios';

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

const useContent = (section, defaultContent = {}) => {
    const [content, setContent] = useState(defaultContent);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        const fetchContent = async () => {
            try {
                const res = await axios.get(`${apiUrl}/api/content/${section}`);
                if (isMounted && res.data && Object.keys(res.data).length > 0) {
                    // Merge with defaults to ensure missing keys don't break UI
                    setContent({ ...defaultContent, ...res.data });
                }
            } catch (err) {
                console.error(`Failed to fetch content for ${section}`, err);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchContent();
        return () => { isMounted = false; };
    }, [section]); // Dependency array includes section

    return { content, loading };
};

export default useContent;
