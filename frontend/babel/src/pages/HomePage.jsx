import React from 'react'
import HomeHeader from '../components/HomeHeader'
import NavBar from '../components/NavBar'
import HomeContent from '../components/HomeContent'
import Footer from '../components/Footer'
import AddToCartBubble from '../components/AddToCartBubble'
export default function HomePage() {
  return (
    <div>
        <NavBar />
      <HomeHeader />
      <AddToCartBubble />
      <HomeContent />
      <Footer />
    </div>
  )
}
