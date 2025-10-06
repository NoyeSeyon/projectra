import React, { useState } from 'react'
import { BotIcon } from '@/components/icons/Icons'
import AIChat from './AIChat'

export default function AIFloatingButton() {
  const [isVisible, setIsVisible] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)

  const handleToggle = () => {
    if (isMinimized) {
      setIsMinimized(false)
    } else {
      setIsVisible(!isVisible)
    }
  }

  const handleClose = () => {
    setIsVisible(false)
    setIsMinimized(false)
  }

  const handleMinimize = () => {
    setIsMinimized(true)
  }

  return (
    <>
      {/* Floating Action Button */}
      {!isVisible && (
        <button
          onClick={handleToggle}
          className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-green-500 via-green-600 to-green-700 hover:from-green-600 hover:via-green-700 hover:to-green-800 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 z-[9998] flex items-center justify-center group"
          title="Open ProJectra AI Assistant"
        >
          <BotIcon className="w-7 h-7 group-hover:rotate-12 transition-transform duration-300" />
          
          {/* Pulse animation */}
          <div className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-20"></div>
        </button>
      )}

      {/* AI Chat Window */}
      <AIChat
        isVisible={isVisible}
        onClose={handleClose}
        onMinimize={handleMinimize}
        isMinimized={isMinimized}
      />
    </>
  )
}
