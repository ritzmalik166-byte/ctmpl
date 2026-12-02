import mongoose from "mongoose";

const trafficTrackerSchema = new mongoose.Schema({

    trackingId: { type: String, required: true, unique: true },
    category: { type: String, enum: ["blog", "page"], required: true },
    blogId: { type: mongoose.Schema.Types.ObjectId, ref: "Blog", default: null },
    pageSlug: { type: String, default: null },

    publicIpAddress: { type: String, required: true },
    country: { type: String, required: true },
    state: { type: String, required: true },
    city: { type: String, required: true },
    latitude: { type: String, required: true },
    longitude: { type: String, required: true },
    ispName: { type: String, required: true },
    organization: { type: String, required: true },
    timezone: { type: String, required: true },
    vpnDetection: { type: String, required: true },
    mobileNetwork: { type: String, required: true },

    createdAt: { type: Date, default: Date.now },
});

export const TrafficTracker = mongoose.model("TrafficTracker", trafficTrackerSchema);