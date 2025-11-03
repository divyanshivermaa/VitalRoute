const SOSButton = ({ onClick }) => {
  return (
    <div className="flex flex-col items-center justify-center">
      <button
        onClick={onClick}
        className="relative bg-emergency text-white font-bold py-6 px-12 rounded-full shadow-2xl transform hover:scale-105 transition-all duration-200 animate-pulse-emergency"
      >
        {/* Pulsing ring effect */}
        <div className="absolute inset-0 rounded-full bg-emergency animate-pulse-emergency opacity-75"></div>
        
        {/* Button content */}
        <div className="relative z-10 flex items-center space-x-3">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="text-2xl">SOS</span>
        </div>
      </button>
      
      {/* Label */}
      <p className="mt-4 text-emergency font-semibold text-lg">Emergency Dispatch</p>
    </div>
  )
}

export default SOSButton

