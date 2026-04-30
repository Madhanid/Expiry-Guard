"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { Item } from "@/types"

interface CalendarViewProps {
  items: Item[]
}

export function CalendarView({ items }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const daysInMonth = getDaysInMonth(currentDate)
  const firstDay = getFirstDayOfMonth(currentDate)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  const getItemsForDay = (day: number) => {
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    return items.filter((item) => {
      const expiryDate = new Date(item.expiryDate)
      return (
        expiryDate.getDate() === targetDate.getDate() &&
        expiryDate.getMonth() === targetDate.getMonth() &&
        expiryDate.getFullYear() === targetDate.getFullYear()
      )
    })
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Expiry Calendar</h1>
          <p className="text-gray-600">Visual timeline of expiring items</p>
        </div>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={previousMonth}
            className="bg-white border-rose-200 hover:bg-rose-50"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <div className="text-center min-w-[200px]">
            <p className="text-2xl font-bold text-gray-900">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={nextMonth}
            className="bg-white border-rose-200 hover:bg-rose-50"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <Card className="p-6 bg-white/90 backdrop-blur-xl border-rose-200 shadow-md">
        <div className="grid grid-cols-7 gap-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}

          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}

          {days.map((day) => {
            const dayItems = getItemsForDay(day)
            const today = new Date()
            const isToday =
              day === today.getDate() &&
              currentDate.getMonth() === today.getMonth() &&
              currentDate.getFullYear() === today.getFullYear()

            return (
              <div
                key={day}
                className={`aspect-square p-2 rounded-lg border transition-all ${
                  isToday
                    ? "bg-rose-100 border-rose-400"
                    : dayItems.length > 0
                      ? "bg-orange-50 border-orange-300 hover:border-orange-400"
                      : "bg-white border-rose-100 hover:border-rose-200"
                }`}
              >
                <div className="text-sm font-semibold text-gray-900 mb-1">{day}</div>
                {dayItems.length > 0 && (
                  <div className="space-y-1">
                    {dayItems.slice(0, 2).map((item) => (
                      <div key={item.id} className="text-xs bg-orange-200 text-orange-800 px-1 py-0.5 rounded truncate">
                        {item.name}
                      </div>
                    ))}
                    {dayItems.length > 2 && <div className="text-xs text-gray-600">+{dayItems.length - 2} more</div>}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      <div className="flex gap-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-rose-100 border border-rose-400" />
          <span className="text-sm text-gray-600">Today</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-orange-50 border border-orange-300" />
          <span className="text-sm text-gray-600">Has expiring items</span>
        </div>
      </div>
    </div>
  )
}
