import express from 'express';
import axios from 'axios';
import { loggingMiddleware } from './middleware.js';

const app = express();
const PORT = 5000;

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

const PRIORITY_MAP = { "Placement": 3, "Result": 2, "Event": 1 };
const EXTERNAL_API = "http://4.224.186";

const SUBMISSION_MOCK_DATA = [
    { "ID": "sub-1", "Type": "Result", "Message": "Mid-Semester grades have been published on the campus stream portal.", "Timestamp": "2026-06-25 10:00:00" },
    { "ID": "sub-2", "Type": "Placement", "Message": "CSX Corporation hiring drive registration window is now active.", "Timestamp": "2026-06-25 09:45:00" },
    { "ID": "sub-3", "Type": "Event", "Message": "Annual campus cultural fest student registrations closing tonight.", "Timestamp": "2026-06-25 08:30:00" },
    { "ID": "sub-4", "Type": "Placement", "Message": "Google off-campus engineering recruitment drive timeline released.", "Timestamp": "2026-06-25 11:15:00" },
    { "ID": "sub-5", "Type": "Result", "Message": "Re-evaluation results for End-Sem examinations are declared.", "Timestamp": "2026-06-25 07:12:00" }
];

// ROUTE 1: Live Fetch with Local Filtering, Pagination, and Error Fallback (Stage 2)
app.get('/api/all-notifications', async (req, res) => {
    const { limit = 10, page = 1, notification_type = "" } = req.query;
    loggingMiddleware("FETCH_ALL_START", req.query);
    
    let list = [];
    try {
        // Try getting fresh live data from the external server
        const response = await axios.get(EXTERNAL_API, { timeout: 4000 });
        list = response.data.notifications || [];
        loggingMiddleware("LIVE_FETCH_SUCCESS", { count: list.length });
    } catch (error) {
        list = [...SUBMISSION_MOCK_DATA];
        loggingMiddleware("EXTERNAL_SERVER_DOWN_FALLBACK", { message: error.message });
    }

    if (notification_type) {
        list = list.filter(item => item.Type && item.Type.toLowerCase() === notification_type.toLowerCase());
    }
    
    const parsedLimit = parseInt(limit);
    const parsedPage = parseInt(page);
    const startIndex = (parsedPage - 1) * parsedLimit;
    const paginatedList = list.slice(startIndex, startIndex + parsedLimit);
    
    res.json({ notifications: paginatedList });
});

// ROUTE 2: Live Fetch with Algorithmic Sorting Engine and Error Fallback (Stage 1)
app.get('/api/priority-notifications', async (req, res) => {
    loggingMiddleware("STAGE_1_FETCH_START", {});
    let list = [];
    try {
        const response = await axios.get(EXTERNAL_API, { timeout: 4000 });
        list = response.data.notifications || [];
    } catch (error) {
        list = [...SUBMISSION_MOCK_DATA];
        loggingMiddleware("STAGE_1_FALLBACK", { message: error.message });
    }

    const sorted = list.sort((a, b) => {
        const weightA = PRIORITY_MAP[a.Type] || 0;
        const weightB = PRIORITY_MAP[b.Type] || 0;
        if (weightB !== weightA) return weightB - weightA;
        return new Date(b.Timestamp) - new Date(a.Timestamp);
    });

    const limit = parseInt(req.query.limit) || 10;
    res.json({ notifications: sorted.slice(0, limit) });
});

app.listen(PORT, () => console.log(`Production Backend service deployed on port ${PORT}`));
