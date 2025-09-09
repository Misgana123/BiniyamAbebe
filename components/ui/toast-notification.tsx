"use client"

import { useState, useEffect } from "react"
import { X, CheckCircle, AlertCircle, Info } from "lucide-react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const toastVariants = cva("fixed flex items-center gap-3 p-4 rounded-lg shadow-lg transition-all duration-300 z-50", {
  variants: {
    variant: {
      success: "bg-green-50 text-green-800 border-l-4 border-green-500",
      error: "bg-red-50 text-red-800 border-l-4 border-red-500",
      info: "bg-blue-50 text-blue-800 border-l-4 border-blue-500",
      warning: "bg-yellow-50 text-yellow-800 border-l-4 border-yellow-500",
    },
    position: {
      "top-right": "top-4 right-4",
      "top-left": "top-4 left-4",
      "bottom-right": "bottom-4 right-4",
      "bottom-left": "bottom-4 left-4",
      "top-center": "top-4 left-1/2 -translate-x-1/2",
      "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
    },
  },
  defaultVariants: {
    variant: "success",
    position: "top-right",
  },
})

export type ToastProps = {
  message: string
  variant?: "success" | "error" | "info" | "warning"
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top-center" | "bottom-center"
  duration?: number
  onClose?: () => void
}

export function Toast({ message, variant = "success", position = "top-right", duration = 3000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      if (onClose) setTimeout(onClose, 300) // Allow time for exit animation
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  if (!isVisible && !message) return null

  const IconComponent = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
    warning: AlertCircle,
  }[variant]

  return (
    <div
      className={cn(
        toastVariants({ variant, position }),
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[-20px]",
        "max-w-md",
      )}
    >
      <IconComponent className="h-5 w-5 shrink-0" />
      <p className="flex-1">{message}</p>
      <button
        onClick={() => {
          setIsVisible(false)
          if (onClose) setTimeout(onClose, 300)
        }}
        className="text-gray-500 hover:text-gray-700 focus:outline-none"
      >
        <X className="h-4 w-4" />
        <span className="sr-only">Close</span>
      </button>
    </div>
  )
}

export function useToast() {
  const [toasts, setToasts] = useState<(ToastProps & { id: string })[]>([])

  const showToast = (props: ToastProps) => {
    const id = Math.random().toString(36).substring(2, 9)
    setToasts((prev) => [...prev, { ...props, id }])
    return id
  }

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }

  const ToastContainer = () => (
    <>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          variant={toast.variant}
          position={toast.position}
          duration={toast.duration}
          onClose={() => dismissToast(toast.id)}
        />
      ))}
    </>
  )

  return {
    showToast,
    dismissToast,
    ToastContainer,
  }
}
