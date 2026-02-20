import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    avatar: { type: String, default: "" },
    checkin: { type: Date, required: true },
    checkout: { type: Date, required: true },
    nights: { type: Number, required: true },
    paymentId: { type: String, default: "" }, // Not required initially
    specialRequest: { type: String, default: "" },
    totalAmount: { type: Number, required: true },
    adults: { type: Number, default: 0 },
    kids: { type: Number, default: 0 },
    kidsAges: { type: [String], default: [] },
    pets: { type: Number, default: 0 },
    extraChildCharge: { type: Number, default: 0 },
    roomNames: { type: String, required: true },
    remainingAmount: { type: Number, default: 0 },
    advanceAmount: { type: Number, default: 0 },
    addOns: {
      type: [
        {
          name: String,
          price: Number,
          quantity: Number,
        },
      ],
      default: [],
    },
    selectedRooms: {
      type: [
        {
          roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room" },
          roomName: String,
          price: Number,
          images: [String],
          extraChildCharge: Number,
        },
      ],
      required: true,
    },
    rescheduledCount: { type: Number, default: 0 },
    paymentMode: { type: String, default: "online" }, // online | pay_at_hotel
    status: { type: String, default: "pending" }, // pending | confirmed | cancelled
  },
  { timestamps: true }
);

export default mongoose.model("Booking", BookingSchema);
