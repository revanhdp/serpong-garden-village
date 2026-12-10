import type { ComponentProps } from 'react'
import { Dialog as Primitive } from 'radix-ui'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export const Dialog = Primitive.Root
export const DialogTrigger = Primitive.Trigger
export const DialogTitle = Primitive.Title
export const DialogDescription = Primitive.Description

export function DialogContent({ className, children, ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 bg-black/55" />
      <Primitive.Content
        className={cn('fixed top-[12vh] left-1/2 z-50 max-h-[76vh] w-[min(92vw,36rem)] -translate-x-1/2 overflow-auto border border-border bg-background p-6 shadow-2xl', className)}
        {...props}
      >
        {children}
        <Primitive.Close className="absolute top-3 right-3 grid size-11 cursor-pointer place-items-center hover:bg-muted" aria-label="Tutup pencarian">
          <X size={19} aria-hidden="true" />
        </Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  )
}
