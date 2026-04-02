"use client"

import { QueryClientProvider } from "@tanstack/react-query"
import { ReactNode } from "react"
import { appQueryClient } from './queryClient'

export default function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={appQueryClient}>
      {children}
    </QueryClientProvider>
  )
}
