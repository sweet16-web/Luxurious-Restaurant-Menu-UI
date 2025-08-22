import React, { useState } from 'react'

const ERROR_IMG_SRC =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg=='

export function ImageWithFallback(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const [didError, setDidError] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  const handleError = () => {
    setDidError(true)
    setIsLoading(false)
  }

  const handleLoad = () => {
    setIsLoading(false)
  }

  const { src, alt, style, className, ...rest } = props

  return didError ? (
    <div
      className={`inline-block bg-gray-800 border border-gray-700 text-center align-middle ${className ?? ''}`}
      style={style}
    >
      <div className="flex items-center justify-center w-full h-full">
        <div className="text-center p-4">
          <img src={ERROR_IMG_SRC} alt="Error loading image" className="mx-auto mb-2 opacity-50" />
          <p className="text-gray-400 text-sm">Image not available</p>
          <p className="text-gray-600 text-xs mt-1">{alt}</p>
        </div>
      </div>
    </div>
  ) : (
    <div className={`relative ${className ?? ''}`} style={style}>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-800 border border-gray-700 flex items-center justify-center">
          <div className="animate-pulse">
            <div className="w-12 h-12 bg-gray-600 rounded-full animate-spin border-4 border-gray-600 border-t-yellow-400"></div>
          </div>
        </div>
      )}
      <img 
        src={src} 
        alt={alt} 
        className={className}
        style={style} 
        {...rest} 
        onError={handleError}
        onLoad={handleLoad}
      />
    </div>
  )
}
