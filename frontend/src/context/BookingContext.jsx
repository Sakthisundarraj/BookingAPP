import React, { createContext, useContext, useState, useEffect } from 'react';

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
    const [bookingDetails, setBookingDetails] = useState(() => {
        const saved = localStorage.getItem('bookingDetails');
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);

        return saved ? JSON.parse(saved) : {
            checkin: today.toISOString().split('T')[0],
            checkout: tomorrow.toISOString().split('T')[0],
            adults: "2",
            kids: "0",
            pets: "0",
        };
    });

    useEffect(() => {
        localStorage.setItem('bookingDetails', JSON.stringify(bookingDetails));
    }, [bookingDetails]);

    const updateBooking = (details) => {
        setBookingDetails(prev => ({ ...prev, ...details }));
    };

    return (
        <BookingContext.Provider value={{ bookingDetails, updateBooking }}>
            {children}
        </BookingContext.Provider>
    );
};

export const useBooking = () => {
    const context = useContext(BookingContext);
    if (!context) {
        throw new Error('useBooking must be used within a BookingProvider');
    }
    return context;
};
