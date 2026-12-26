"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { clearSavedSession } from "@/hooks/use-instagram-session"

export function DeleteAccount() {
  const [deleting, setDeleting] = useState(false)

  async function remove() {
    setDeleting(true)
    const res = await fetch("/api/instagram/account", { method: "DELETE" }).catch(() => null)
    if (res?.ok) {
      clearSavedSession()
      window.location.href = "/"
      return
    }
    toast.error("Não foi possível apagar os dados. Tente novamente.")
    setDeleting(false)
  }

  return (
    <section className="glass flex flex-wrap items-center justify-between gap-4 p-6">
      <div>
        <h2 className="text-lg font-bold">Apagar conta e dados</h2>
        <p className="mt-1 text-sm text-muted-foreground">Remove token, automações, conversas e estatísticas deste painel.</p>
      </div>
      <AlertDialog>
        <AlertDialogTrigger disabled={deleting} className="rounded-full border border-destructive/60 px-5 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/15">
          {deleting ? <Loader2 className="size-4 animate-spin" /> : "Apagar tudo"}
        </AlertDialogTrigger>
        <AlertDialogContent className="bg-popover">
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar tudo de vez?</AlertDialogTitle>
            <AlertDialogDescription>Suas automações param e todo o histórico é apagado. Não dá para desfazer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={remove}>Apagar tudo</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
