"use client"

import { useState } from "react"
import { Menu } from "lucide-react"
import { Sidebar } from "@/components/layout/sidebar"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

interface MobileNavProps {
  username: string
  profilePic?: string | null
  onLogout?: () => void
}

export function MobileNav(props: MobileNavProps) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Abrir menu"><Menu className="size-6" /></Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[136px] border-0 bg-sidebar p-0" aria-describedby={undefined}>
        <SheetTitle className="sr-only">Menu principal</SheetTitle>
        <Sidebar {...props} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}
