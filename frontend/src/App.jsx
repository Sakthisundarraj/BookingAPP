import React from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Home from './components/Home'
import Header from './components/Header'
import Rooms from './components/Rooms'
import RoomDetails from './components/RoomDetails' // Imported here
import Profile from './components/Profile'
import Login from './components/Login'
import Register from './components/Register'
import Booking from './components/Booking'
import ForgotPassword from './components/ForgotPassword'
import Roomheader from './components/Roomheader'
import PaymentButton from './components/PaymentButton'
import BookingStep from './components/BookingStep'
import Nextstep from './components/Nextstep'
import Payment from './components/Payment'
import Confirmbooking from './components/Confirmbooking'
import AddOns from './components/AddOns'

import ScrollToTop from './components/ScrollToTop'
import Footer from './components/Footer'
import Contact from './components/Contact'
import OurStory from './components/OurStory'
import Cuisine from './components/Cuisine'

const App = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Header />
      <div className="flex-grow">
        <Routes>
          {/* <Route path="/" element={<PaymentButton/>} /> */}
          <Route path="/" element={<Home />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/room/:id" element={<RoomDetails />} />

          {/* <Route path="/rooms" element={<Rooms/>}/> */}
          <Route path="/roomheader" element={<Roomheader />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/register" element={<Register />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/our-story" element={<OurStory />} />
          <Route path="/cuisine" element={<Cuisine />} />
          <Route path="/booking" element={<Booking />} />
          {/* <Route path="/reservation" element={<Reservation />} /> -- DELETED */}
          <Route path="/booking-step" element={<BookingStep />} />
          <Route path="/next-step" element={<Nextstep />} />
          <Route path="/addons" element={<AddOns />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/booking-confirm" element={<Confirmbooking />} />
          <Route path="/profile" element={<Profile />} />



        </Routes>
      </div>
      <Footer />
    </div>
  )
}

export default App